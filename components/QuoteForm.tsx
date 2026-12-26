"use client";

import { useEffect, useRef, useState } from "react";
import { lines } from "@/lib/site";
import { phoneProblem, prettyPhone, quoteProblem, type QuoteProblem } from "@/lib/quote-check";

/**
 * The quote form.
 *
 * THE REQUEST IS SENT AT THE END OF THE FIRST PART, since 23 December 2026.
 * Before that the form had two steps and one send, at the end of the second.
 * The first step asked for everything needed to call somebody back, and then
 * a button marked Continue led to a page of optional questions with the real
 * button under them. Anybody who typed their name and number, pressed
 * Continue, looked at four more boxes and put the phone down was gone, and
 * the agency never knew they had been there. Those are exactly the people a
 * short first step exists to catch.
 *
 * So the first button sends. The request is in the workroom before the
 * second part is even on screen, the visitor is told so, and the optional
 * questions become what they always were: a way to sharpen a quote that is
 * already coming. Answering them ADDS to the request that was just sent
 * (app/api/quote/details), using a key the server handed back with it.
 * Skipping them costs nothing.
 *
 * SHORT FIRST PART, ON PURPOSE. Insurance lead forms average about eight
 * fields and convert around six percent. A five-field form finishes roughly
 * twice as often as an eight-field one, and the drop is not linear: there is
 * a cliff at about five.
 *
 * ONE COMPONENT, SEVERAL PLACES. `variant="page"` is /quote. `variant="band"`
 * is the gold closing band (components/QuoteBand.tsx): on the homepage, where
 * the client asked for a quote "on the homepage" on 16 September and got a
 * button to another page, and since 26 December 2026 at the foot of every
 * coverage page, with that page's line already chosen. The band
 * leaves out the optional email and does not render the second part until
 * the first is sent, because a card on a homepage is not the place for nine
 * boxes.
 *
 * IT WORKS WITH JAVASCRIPT OFF. This is a real form with a real action and
 * method. With no scripts the page variant shows both parts at once with one
 * button under them, and the band shows its four boxes with its own button;
 * either posts everything it has and the handler redirects. The parts are
 * hidden by a class that only a script adds (`stepped`).
 *
 * WHICH BUTTON ENTER PRESSES. A form's default button is its first submit
 * button in the markup, shown or not. That is the first part's, so Enter in
 * any box submits the form, and onSubmit decides what that means from the
 * phase: send the request, or add the details. (An earlier version disabled
 * the only submit while step one showed, which stopped Enter sending early
 * and also left the Go key on a phone keyboard dead.)
 *
 * WHAT A SECOND PASS FOUND THE SAME DAY, each by doing it, and still true:
 *
 *  - Focus follows what just appeared: the confirmation after a send, the
 *    last word after the details. It used to fall back to the top of the
 *    document, so a keyboard or screen reader user was told nothing.
 *  - A refused no-script send lands on /quote#send-failed, and the line with
 *    that id is shown by CSS alone (`:target`), because the visitor who needs
 *    it is the one whose scripts are not running.
 *  - Each error is a whole sentence of its own. They used to all end
 *    "Nothing was lost", including the ones about a bad ZIP.
 *  - THE BOT TRAP IS NOT NAMED "company". Chrome's autofill ignores
 *    autocomplete="off" for address details and puts a saved employer in a
 *    hidden box with that name, and the handler answers a filled trap with
 *    "Got it" and throws the request away. The trap's name and label mean
 *    nothing to autofill.
 *
 * WHAT A USABILITY PASS FOUND ON 26 DECEMBER 2026, against Nielsen's ten
 * heuristics, and what each became:
 *
 *  - THE NUMBER IS READ BACK, AND CAN BE FIXED. The confirmation said "at the
 *    number you gave us", so a mistyped digit was invisible, and the first
 *    part was gone from the screen with no way back to it. It now prints the
 *    number, with "Wrong number?" beside it. The same ticket that adds the
 *    optional answers replaces the number.
 *  - ERRORS SIT UNDER THE BOX THEY ARE ABOUT, with the cursor in that box.
 *    The browser's bubble for a bad ZIP said "Please match the requested
 *    format" and named no format, and the server's sentences all appeared
 *    under the button. One function (lib/quote-check.ts) now answers for
 *    both sides and names the box. The browser's own checking is switched off
 *    once a script is running (`noValidate`) and left on when one is not,
 *    with a `title` on the ZIP box so even that bubble says five digits.
 *  - A ZIP CODE OUTSIDE MICHIGAN IS TURNED AWAY, kindly, before it is sent.
 *  - "NO THANKS" ASKS FIRST when there is typing in the optional boxes. It
 *    used to throw the typing away.
 *  - THE WORDS ABOVE THE FORM CHANGE WHEN IT IS SENT. The headline over it
 *    went on saying "Fill this out" above a box that said "Got it". The form
 *    marks the nearest [data-quote-scope] as sent and the stylesheet swaps
 *    the two headlines (.q-ask and .q-sent), which keeps the pages static.
 *  - THE DECLARATIONS PAGE HAS SOMEWHERE TO GO. Three places on the site say
 *    "send us your declarations page" and linked to a form with no upload and
 *    no address. The form now says where: the agency's own email, handed in
 *    as a prop because this is a client component.
 *
 * THREE PLACES NOW. `line` preselects the coverage, for the form at the
 * foot of each coverage page.
 */

type Phase = "ask" | "more" | "done";
type Ticket = { id: string; key: string };

const OPTIONAL = ["address", "current_carrier", "renewal", "notes"] as const;

export default function QuoteForm({
  variant = "page",
  line,
  email,
}: {
  variant?: "page" | "band";
  /** A coverage slug to preselect. The ?line= hint is only read without it. */
  line?: string;
  /** The agency's email, when the site has one, for the declarations page. */
  email?: string;
}) {
  const band = variant === "band";
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>("ask");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState<QuoteProblem | null>(null);
  const [added, setAdded] = useState(false);
  const [initialLine, setInitialLine] = useState(line ?? "");
  const [phone, setPhone] = useState("");
  const [confirmSkip, setConfirmSkip] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  /** What the server handed back with the request, so details can be added to it. */
  const ticket = useRef<Ticket | null>(null);

  // Nothing script-only is applied until this flips. Before it does, the
  // server's HTML is the whole no-script path described above.
  useEffect(() => setReady(true), []);

  // Read ?line= here rather than in the page, so the page stays static.
  // Applied to the field after mount, which is why the select is uncontrolled
  // with a defaultValue and gets set directly instead.
  useEffect(() => {
    if (line) return;
    const v = new URLSearchParams(window.location.search).get("line") || "";
    if (!v) return;
    setInitialLine(v);
    const el = formRef.current?.querySelector<HTMLSelectElement>('select[name="line"]');
    if (el) el.value = v;
  }, [line]);

  useEffect(() => {
    if (phase === "more") inRef.current?.focus();
    if (phase === "done") doneRef.current?.focus();
    // The words above the form are the page's, not this component's. Mark
    // the scope and the stylesheet swaps them (.q-ask, .q-sent).
    if (phase !== "ask") {
      rootRef.current?.closest("[data-quote-scope]")?.setAttribute("data-quote", "sent");
    }
  }, [phase]);

  useEffect(() => {
    if (confirmSkip) confirmRef.current?.focus();
  }, [confirmSkip]);

  // Each box needs an id that is unique on its page. The variants never
  // share a page, and the band's are prefixed anyway so that stays true if
  // that ever changes.
  const id = (name: string) => (band ? `q-${name}` : name);

  /** Put a problem under its box and the cursor in the box. */
  function show(p: QuoteProblem, form: HTMLFormElement) {
    setProblem(p);
    setMessage("");
    const el = form.elements.namedItem(p.field);
    if (el instanceof HTMLElement) el.focus();
  }

  async function sendRequest(form: HTMLFormElement) {
    const value = (name: string) => {
      const el = form.elements.namedItem(name);
      return el instanceof HTMLInputElement && el.type !== "checkbox" ? el.value.trim() : "";
    };
    const consent = form.elements.namedItem("consent");
    const found = quoteProblem({
      name: value("name"),
      phone: value("phone"),
      zip: value("zip"),
      email: value("email"),
      consent: consent instanceof HTMLInputElement && consent.checked ? "yes" : "",
    });
    if (found) return show(found, form);

    setBusy(true);
    setMessage("");
    setProblem(null);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        body: new FormData(form),
        headers: { accept: "application/json" },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        field?: QuoteProblem["field"];
        id?: string;
        key?: string;
      };
      if (data.ok) {
        ticket.current = data.id && data.key ? { id: data.id, key: data.key } : null;
        setPhone(prettyPhone(value("phone")));
        // No ticket means there is nothing to add details to, so there is no
        // second part to offer.
        setPhase(ticket.current ? "more" : "done");
      } else if (data.field && data.error) {
        show({ field: data.field, message: data.error }, form);
      } else {
        setMessage(
          (data.error || "Something did not go through.") +
            (res.status === 429 ? " Please call us instead and we will take it down." : "")
        );
      }
    } catch {
      setMessage(
        "We could not reach the server. Nothing you typed was lost, so you can try again, or call us and we will take it down."
      );
    } finally {
      setBusy(false);
    }
  }

  /** Whether anything is typed in the optional boxes. */
  function typed(form: HTMLFormElement | null): boolean {
    if (!form) return false;
    return OPTIONAL.some((name) => {
      const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
      return Boolean(el?.value.trim());
    });
  }

  async function addDetails(form: HTMLFormElement) {
    const t = ticket.current;
    // Nothing typed is the same as the "that is everything" button.
    if (!typed(form) || !t) {
      setPhase("done");
      return;
    }
    const body = new FormData();
    for (const name of OPTIONAL) {
      const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
      body.set(name, el?.value.trim() ?? "");
    }
    body.set("id", t.id);
    body.set("key", t.key);

    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/quote/details", {
        method: "POST",
        body,
        headers: { accept: "application/json" },
      });
      const data = (await res.json()) as { ok?: boolean };
      if (data.ok) {
        setAdded(true);
        setPhase("done");
      } else {
        throw new Error("refused");
      }
    } catch {
      // The request itself is safe, and that is the first thing to say.
      setMessage(
        "Your request is already in and we will call you. These extra details did not save, so you can try once more or just tell us on the call."
      );
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (phase === "ask") void sendRequest(e.currentTarget);
    else if (phase === "more") void addDetails(e.currentTarget);
  }

  /** A problem goes away when the box it is about is touched again. */
  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const t = e.target;
    if (problem && (t instanceof HTMLInputElement || t instanceof HTMLSelectElement) && t.name === problem.field) {
      setProblem(null);
    }
  }

  const bad = (field: QuoteProblem["field"]) =>
    problem?.field === field
      ? { "aria-invalid": true as const, "aria-describedby": id(`err-${field}`) }
      : {};
  const errorFor = (field: QuoteProblem["field"]) =>
    problem?.field === field ? (
      <p className="qf-fielderr" id={id(`err-${field}`)} role="alert">
        {problem.message}
      </p>
    ) : null;

  const decPage = email ? (
    <p className="qf-dec">
      Have your current policy to hand? Email us its declarations page, which is the summary at
      the front, at <a href={`mailto:${email}`}>{email}</a>. We will read it before we call.
    </p>
  ) : null;

  if (phase === "done") {
    return (
      <div className="qf-root" ref={rootRef}>
        <div className="qf-done" role="status">
          <h2 ref={doneRef} tabIndex={-1}>Got it.</h2>
          <p>
            Your request is in. We will call you at {phone ? <strong>{phone}</strong> : "the number you gave us"},
            usually the same business day and always within one.
          </p>
          <PhoneFix phone={phone} ticket={ticket.current} onChanged={setPhone} idBase={id("fix")} />
          {added ? <p>The extra details are with your request.</p> : null}
          {decPage}
          <p className="qf-honest">
            Nothing is bound and nothing has changed about your current coverage. You are insured
            by whatever policy you had five minutes ago until a carrier issues a new one in
            writing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="qf-root" ref={rootRef}>
      <form
        className={ready ? `qf stepped phase-${phase}` : "qf"}
        action="/api/quote"
        method="post"
        onSubmit={onSubmit}
        onInput={onInput}
        // Our own sentences once a script is running; the browser's when not.
        noValidate={ready}
        ref={formRef}
      >
        {/* The bot trap. Off screen and out of the tab order. Its name and
            label mean nothing to a browser's autofill, on purpose. */}
        <div className="qf-hp" aria-hidden="true">
          <label htmlFor={id("hp_extra")}>Leave this box empty</label>
          <input id={id("hp_extra")} name="hp_extra" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Shown only when the address ends in #send-failed, which is where the
            handler sends a no-script request it had to refuse. Only the page
            variant carries it: that is the page the handler sends people to. */}
        {band ? null : (
          <p id="send-failed" className="qf-failed">
            That request did not go through, and what you typed did not come back with the page.
            Please fill it in again, or call us and we will take it down. We need a name, a phone
            number with its area code, a Michigan ZIP code and the box ticked.
          </p>
        )}

        {phase === "more" ? (
          <div className="qf-in">
            <h2 ref={inRef} tabIndex={-1}>Got it. We will call you.</h2>
            <p role="status">
              Your request is in, and you do not need to do anything else. We will call you at{" "}
              <strong>{phone}</strong>, usually the same business day and always within one.
            </p>
            <PhoneFix phone={phone} ticket={ticket.current} onChanged={setPhone} idBase={id("fix")} />
          </div>
        ) : null}

        <fieldset data-step="1">
          <legend>What do you need covered?</legend>

          <div className="qf-row">
            <label htmlFor={id("line")}>Coverage</label>
            <select id={id("line")} name="line" defaultValue={initialLine}>
              <option value="">Not sure yet</option>
              {lines.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="qf-row">
            <label htmlFor={id("name")}>Your name</label>
            <input id={id("name")} name="name" type="text" required autoComplete="name" {...bad("name")} />
            {errorFor("name")}
          </div>

          <div className="qf-two">
            <div className="qf-row">
              <label htmlFor={id("phone")}>Phone</label>
              <input
                id={id("phone")}
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                {...bad("phone")}
              />
              {errorFor("phone")}
            </div>
            <div className="qf-row">
              <label htmlFor={id("zip")}>ZIP code</label>
              <input
                id={id("zip")}
                name="zip"
                type="text"
                required
                autoComplete="postal-code"
                inputMode="numeric"
                // For the browser's own bubble, which is all a visitor
                // without scripts gets. It quotes the title after its
                // stock sentence.
                pattern="4[89][0-9]{3}"
                title="Five digits. Michigan ZIP codes start with 48 or 49."
                maxLength={5}
                {...bad("zip")}
              />
              {errorFor("zip")}
            </div>
          </div>

          {band ? null : (
            <div className="qf-row">
              <label htmlFor={id("email")}>
                Email <span className="qf-opt">optional</span>
              </label>
              <input id={id("email")} name="email" type="email" autoComplete="email" {...bad("email")} />
              {errorFor("email")}
            </div>
          )}

          <div className="qf-consent">
            <input id={id("consent")} name="consent" type="checkbox" value="yes" required {...bad("consent")} />
            <label htmlFor={id("consent")}>
              You may call or text me about this request at the number above. Message and data
              rates may apply, texts are not required to buy anything, and I can stop them any
              time by replying STOP.
            </label>
          </div>
          {errorFor("consent")}

          <div className="qf-actions">
            {/* On the page this button needs a script, because without one the
                single button under both parts does the sending. In the band it
                is the only button there is, so it is always shown. */}
            <button type="submit" className={band ? "btn" : "btn qf-jsonly"} disabled={busy}>
              {busy && phase === "ask" ? "Sending" : "Send my request"}
            </button>
            <p className="qf-note">That is all we need to call you back.</p>
          </div>
        </fieldset>

        {band && phase !== "more" ? null : (
          <fieldset data-step="2">
            <legend>
              {phase === "more" ? "One more thing, only if you want" : "Anything that makes the quote sharper"}
            </legend>
            <p className="qf-optnote">
              {phase === "more"
                ? "These make the quote sharper. All of them are optional, and we will ask on the call if you skip them."
                : "All of this is optional. Skip it and we will ask on the call."}
            </p>

            <div className="qf-row">
              <label htmlFor={id("address")}>Street address</label>
              <input id={id("address")} name="address" type="text" autoComplete="street-address" />
            </div>
            <div className="qf-two">
              <div className="qf-row">
                <label htmlFor={id("current_carrier")}>Who covers you now</label>
                <input id={id("current_carrier")} name="current_carrier" type="text" />
              </div>
              <div className="qf-row">
                <label htmlFor={id("renewal")}>When does it renew</label>
                <input id={id("renewal")} name="renewal" type="text" placeholder="March, or not sure" />
              </div>
            </div>
            <div className="qf-row">
              <label htmlFor={id("notes")}>Anything else we should know</label>
              <textarea id={id("notes")} name="notes" rows={band ? 3 : 4} />
            </div>

            {decPage}

            <p className="qf-nodob">
              We are not asking for dates of birth, license numbers or vehicle identification
              numbers on a web form. Those come up on the call, with a person.
            </p>

            {confirmSkip ? (
              /* "No thanks" used to throw away whatever was typed above it.
                 It asks now, and only when there is something to lose. */
              <div className="qf-confirm" role="group" aria-labelledby={id("skip-q")}>
                <p id={id("skip-q")}>You typed some answers above. Do you want them added to your request?</p>
                <div className="qf-actions">
                  <button type="submit" className="btn" disabled={busy} ref={confirmRef}>
                    {busy ? "Adding" : "Yes, add them"}
                  </button>
                  <button type="button" className="btn ghost" disabled={busy} onClick={() => setPhase("done")}>
                    No, leave them out
                  </button>
                </div>
              </div>
            ) : (
              <div className="qf-actions">
                {/* Before a script runs this is the page's one visible button and
                    it sends everything. After the request is in, it adds to it. */}
                <button type="submit" className="btn" disabled={busy}>
                  {phase === "more" ? (busy ? "Adding" : "Add these details") : "Send my request"}
                </button>
                {phase === "more" ? (
                  <button
                    type="button"
                    className="btn ghost"
                    disabled={busy}
                    onClick={() => (typed(formRef.current) ? setConfirmSkip(true) : setPhase("done"))}
                  >
                    No thanks, that is everything
                  </button>
                ) : null}
              </div>
            )}
          </fieldset>
        )}

        {/* No scripts: both parts are visible because the class that hides one
            is only ever added by a script. One button, everything posts. */}
        {band ? null : (
          <noscript>
            <p className="qf-noscript">
              JavaScript is off, which is fine. Everything is on one page, so fill in what you can
              and press Send. It all goes at once.
            </p>
          </noscript>
        )}

        {message ? (
          <p className="qf-error" role="alert">
            {message}
          </p>
        ) : null}
      </form>
    </div>
  );
}

/**
 * "Wrong number?", beside the number the confirmation has just read back.
 *
 * Not a form: it sits inside the quote form in one phase, and a form inside
 * a form is not allowed. So it is a box and a button, and Enter in the box
 * is caught here so it saves the number instead of submitting the form
 * around it.
 *
 * With no ticket there is nothing to correct (the lead was logged, not
 * stored), so the link is not offered and the number is only read back.
 */
function PhoneFix({
  phone,
  ticket,
  onChanged,
  idBase,
}: {
  phone: string;
  ticket: Ticket | null;
  onChanged: (phone: string) => void;
  idBase: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  /** True once the box has been open, so closing it hands focus back. */
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      box.current?.focus();
    } else if (wasOpen.current) {
      opener.current?.focus();
    }
  }, [open]);

  if (!ticket) return null;

  async function save() {
    if (!ticket || busy) return;
    const next = value.trim();
    const wrong = phoneProblem(next);
    if (wrong) {
      setError(wrong);
      box.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.set("id", ticket.id);
      body.set("key", ticket.key);
      body.set("phone", next);
      const res = await fetch("/api/quote/details", {
        method: "POST",
        body,
        headers: { accept: "application/json" },
      });
      const data = (await res.json()) as { ok?: boolean };
      if (!data.ok) throw new Error("refused");
      onChanged(prettyPhone(next));
      setChanged(true);
      setOpen(false);
      setValue("");
    } catch {
      setError("That did not save. Please call us and we will put the right number on your request.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <p className="qf-fixline">
        {changed ? <span role="status">Changed. We will call {phone}. </span> : null}
        <button
          type="button"
          className="qf-link"
          ref={opener}
          onClick={() => {
            setValue("");
            setError("");
            setOpen(true);
          }}
        >
          {changed ? "Change it again" : "Wrong number?"}
        </button>
      </p>
    );
  }

  return (
    <div className="qf-fix">
      <label htmlFor={idBase}>The right number</label>
      <div className="qf-fix-row">
        <input
          id={idBase}
          ref={box}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${idBase}-err` : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void save();
            }
          }}
        />
        <button type="button" className="btn" disabled={busy} onClick={() => void save()}>
          {busy ? "Saving" : "Save this number"}
        </button>
        <button type="button" className="qf-link" disabled={busy} onClick={() => setOpen(false)}>
          Keep {phone}
        </button>
      </div>
      {error ? (
        <p className="qf-fielderr" id={`${idBase}-err`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
