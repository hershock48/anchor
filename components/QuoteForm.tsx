"use client";

import { useEffect, useRef, useState } from "react";
import { lines } from "@/lib/site";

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
 * TWO PLACES, ONE COMPONENT. `variant="page"` is /quote. `variant="band"` is
 * the homepage's closing band, where the client asked for a quote "on the
 * homepage" on 16 September and got a button to another page. The band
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
 */

type Phase = "ask" | "more" | "done";

export default function QuoteForm({ variant = "page" }: { variant?: "page" | "band" }) {
  const band = variant === "band";
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState<Phase>("ask");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);
  const [initialLine, setInitialLine] = useState("");

  const formRef = useRef<HTMLFormElement>(null);
  const inRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  /** What the server handed back with the request, so details can be added to it. */
  const ticket = useRef<{ id: string; key: string } | null>(null);

  // Nothing script-only is applied until this flips. Before it does, the
  // server's HTML is the whole no-script path described above.
  useEffect(() => setReady(true), []);

  // Read ?line= here rather than in the page, so the page stays static.
  // Applied to the field after mount, which is why the select is uncontrolled
  // with a defaultValue and gets set directly instead.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("line") || "";
    if (!v) return;
    setInitialLine(v);
    const el = formRef.current?.querySelector<HTMLSelectElement>('select[name="line"]');
    if (el) el.value = v;
  }, []);

  useEffect(() => {
    if (phase === "more") inRef.current?.focus();
    if (phase === "done") doneRef.current?.focus();
  }, [phase]);

  async function sendRequest(form: HTMLFormElement) {
    // The server wants ten digits (app/api/quote/route.ts). Say it here, next
    // to the box, in the browser's own bubble.
    const phone = form.querySelector<HTMLInputElement>('input[name="phone"]');
    if (phone) {
      phone.setCustomValidity(
        phone.value === "" || phone.value.replace(/\D/g, "").length >= 10
          ? ""
          : "Please include the area code, ten digits in all."
      );
    }
    if (!form.reportValidity()) return;

    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        body: new FormData(form),
        headers: { accept: "application/json" },
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; id?: string; key?: string };
      if (data.ok) {
        ticket.current = data.id && data.key ? { id: data.id, key: data.key } : null;
        // No ticket means there is nothing to add details to, so there is no
        // second part to offer.
        setPhase(ticket.current ? "more" : "done");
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

  async function addDetails(form: HTMLFormElement) {
    const t = ticket.current;
    const body = new FormData();
    let any = false;
    for (const name of ["address", "current_carrier", "renewal", "notes"]) {
      const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
      const v = el?.value.trim() ?? "";
      if (v) any = true;
      body.set(name, v);
    }
    // Nothing typed is the same as the "that is everything" button.
    if (!any || !t) {
      setPhase("done");
      return;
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

  if (phase === "done") {
    return (
      <div className="qf-done" role="status">
        <h2 ref={doneRef} tabIndex={-1}>Got it.</h2>
        <p>
          Your request is in. We will call you back at the number you gave us, usually the same
          business day and always within one.
        </p>
        {added ? <p>The extra details are with your request.</p> : null}
        <p className="qf-honest">
          Nothing is bound and nothing has changed about your current coverage. You are insured
          by whatever policy you had five minutes ago until a carrier issues a new one in
          writing.
        </p>
      </div>
    );
  }

  // Each box needs an id that is unique on its page. The two variants never
  // share a page, and the band's are prefixed anyway so that stays true if
  // that ever changes.
  const id = (name: string) => (band ? `q-${name}` : name);

  return (
    <form
      className={ready ? `qf stepped phase-${phase}` : "qf"}
      action="/api/quote"
      method="post"
      onSubmit={onSubmit}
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
          Please fill it in again, or call us and we will take it down.
        </p>
      )}

      {phase === "more" ? (
        <div className="qf-in" role="status">
          <h2 ref={inRef} tabIndex={-1}>Got it. We will call you.</h2>
          <p>
            Your request is in, and you do not need to do anything else. We will call you back
            at the number you gave us, usually the same business day and always within one.
          </p>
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
          <input id={id("name")} name="name" type="text" required autoComplete="name" />
        </div>

        <div className="qf-two">
          <div className="qf-row">
            <label htmlFor={id("phone")}>Phone</label>
            <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" inputMode="tel" />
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
              pattern="[0-9]{5}"
              maxLength={5}
            />
          </div>
        </div>

        {band ? null : (
          <div className="qf-row">
            <label htmlFor={id("email")}>
              Email <span className="qf-opt">optional</span>
            </label>
            <input id={id("email")} name="email" type="email" autoComplete="email" />
          </div>
        )}

        <div className="qf-consent">
          <input id={id("consent")} name="consent" type="checkbox" value="yes" required />
          <label htmlFor={id("consent")}>
            You may call or text me about this request at the number above. Message and data
            rates may apply, texts are not required to buy anything, and I can stop them any
            time by replying STOP.
          </label>
        </div>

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

          <p className="qf-nodob">
            We are not asking for dates of birth, license numbers or vehicle identification
            numbers on a web form. Those come up on the call, with a person.
          </p>

          <div className="qf-actions">
            {/* Before a script runs this is the page's one visible button and
                it sends everything. After the request is in, it adds to it. */}
            <button type="submit" className="btn" disabled={busy}>
              {phase === "more" ? (busy ? "Adding" : "Add these details") : "Send my request"}
            </button>
            {phase === "more" ? (
              <button type="button" className="btn ghost" disabled={busy} onClick={() => setPhase("done")}>
                No thanks, that is everything
              </button>
            ) : null}
          </div>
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
  );
}
