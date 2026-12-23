"use client";

import { useEffect, useRef, useState } from "react";
import { lines } from "@/lib/site";

/**
 * The quote form.
 *
 * SHORT FIRST STEP, ON PURPOSE. Insurance lead forms average about eight fields
 * and convert around six percent. A five-field form finishes roughly twice as
 * often as an eight-field one, and the drop is not linear: there is a cliff at
 * about five. So step one asks the four things needed to call somebody back and
 * everything else is optional on step two.
 *
 * IT WORKS WITH JAVASCRIPT OFF. This is a real form with a real action and
 * method, so with no JS it posts everything at once and the handler redirects.
 * The step logic only hides fieldsets; it never gates the submit.
 *
 * THE HIDDEN SUBMIT TRAP. A hidden submit button is still the form's default
 * button, so Enter from step one would submit the whole thing. The step-two
 * submit is `disabled` while step one is showing, which is what actually
 * prevents it. `hidden` alone does not.
 *
 * SIX THINGS A SECOND PASS FOUND, 23 December 2026, each by doing it:
 *
 *  1. Enter did nothing on step one. The disabled submit above stops Enter
 *     from sending the form, which is right, and it also left the key dead:
 *     the Go button on a phone keyboard, pressed in the ZIP box with
 *     everything filled in, was a tap that nothing answered. Enter in a
 *     step-one box now does what Continue does.
 *  2. Continue threw focus away. The button a keyboard or screen reader user
 *     had just pressed was hidden by its own click, so focus fell back to the
 *     top of the document and step two arrived unannounced. Focus now goes
 *     to the heading of the step that just appeared, and the same on Back.
 *  3. So did sending. The form is replaced by the confirmation, and focus
 *     went with the form. It lands on "Got it." now.
 *  4. A failed send with scripts off landed on /quote?error=1, which showed a
 *     clean empty form and not one word. It lands on /quote#send-failed now,
 *     and the line with that id is shown by CSS alone (`:target`), because
 *     the visitor who needs it is the one whose scripts are not running. A
 *     message that waited for a script would have been the same silence.
 *  5. The error line ended every message with "Nothing was lost", including
 *     the ones where the server had just told the visitor what was wrong
 *     with their ZIP. Each message is a whole sentence of its own now.
 *  6. THE BOT TRAP WAS NAMED "company" AND LABELLED "Company". Chrome's
 *     autofill ignores autocomplete="off" for address details, and a hidden
 *     box with that name is exactly where it puts a saved employer. A real
 *     person letting their browser fill in their name and phone could have
 *     had the trap filled for them, and the handler answers a filled trap
 *     with "Got it" and throws the request away. Nobody would ever have
 *     known. The trap has a name and a label that mean nothing to autofill.
 */
export default function QuoteForm() {
  const [step, setStep] = useState(1);
  const [ready, setReady] = useState(false);
  const [initialLine, setInitialLine] = useState("");

  // Nothing JS-only is applied until this flips. Before it does, the server's
  // HTML shows BOTH fieldsets and an enabled submit, which is the entire no-JS
  // path: fill in what you can, press the button, it all posts at once.
  useEffect(() => setReady(true), []);

  // Read ?line= here rather than in the page, so the page stays static.
  // Applied to the field after mount, which is why the select is uncontrolled
  // with a defaultValue and gets set directly instead.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("line") || "";
    if (!v) return;
    setInitialLine(v);
    const el = document.getElementById("line") as HTMLSelectElement | null;
    if (el) el.value = v;
  }, []);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  // True only after the visitor has moved between steps, so the first paint
  // does not pull focus down the page to a heading nobody asked for.
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    formRef.current?.querySelector<HTMLElement>(`fieldset[data-step="${step}"] legend`)?.focus();
  }, [step]);

  useEffect(() => {
    if (state === "done") doneRef.current?.focus();
  }, [state]);

  function goTo(next: number) {
    moved.current = true;
    setStep(next);
  }

  function continueToDetails() {
    const firstStep = formRef.current?.querySelector<HTMLFieldSetElement>('fieldset[data-step="1"]');
    if (!firstStep) return;
    // The server wants ten digits (app/api/quote/route.ts), so say it here,
    // on the step the phone box is on, and not after Send on the next one.
    const phone = firstStep.querySelector<HTMLInputElement>("#phone");
    if (phone) {
      phone.setCustomValidity(
        phone.value.replace(/\D/g, "").length >= 10 || phone.value === ""
          ? ""
          : "Please include the area code, ten digits in all."
      );
    }
    for (const field of firstStep.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")) {
      if (!field.reportValidity()) return;
    }
    goTo(2);
  }

  /** Enter in a step-one box is Continue. The comment at the top says why. */
  function onStepOneKey(e: React.KeyboardEvent<HTMLFieldSetElement>) {
    if (e.key !== "Enter" || !ready) return;
    const t = e.target as HTMLElement;
    if (t.tagName !== "INPUT" && t.tagName !== "SELECT") return;
    e.preventDefault();
    continueToDetails();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;

    setState("sending");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        body: new FormData(form),
        headers: { accept: "application/json" },
      });
      const data = await res.json();
      if (data.ok) {
        setState("done");
      } else {
        setState("error");
        setMessage(
          (data.error || "Something did not go through.") +
            (res.status === 429 ? " Please call us instead and we will take it down." : "")
        );
        // Everything the server checks is on step one.
        if (res.status === 400) goTo(1);
      }
    } catch {
      setState("error");
      setMessage(
        "We could not reach the server. Nothing you typed was lost, so you can try again, or call us and we will take it down."
      );
    }
  }

  if (state === "done") {
    return (
      <div className="qf-done" role="status">
        <h2 ref={doneRef} tabIndex={-1}>Got it.</h2>
        <p>
          Your request is in. We will call you back at the number you gave us, usually the same
          business day and always within one.
        </p>
        <p className="qf-honest">
          Nothing is bound and nothing has changed about your current coverage. You are insured
          by whatever policy you had five minutes ago until a carrier issues a new one in
          writing.
        </p>
      </div>
    );
  }

  return (
    <form
      className={ready ? `qf stepped step-${step}` : "qf"}
      action="/api/quote"
      method="post"
      onSubmit={onSubmit}
      ref={formRef}
    >
      {/* The bot trap. Off screen and out of the tab order. Its name and
          label mean nothing to a browser's autofill, on purpose: see point 6
          in the comment at the top of this file. */}
      <div className="qf-hp" aria-hidden="true">
        <label htmlFor="hp_extra">Leave this box empty</label>
        <input id="hp_extra" name="hp_extra" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Shown only when the address ends in #send-failed, which is where the
          handler sends a no-script request it had to refuse. */}
      <p id="send-failed" className="qf-failed">
        That request did not go through, and what you typed did not come back with the page.
        Please fill it in again, or call us and we will take it down.
      </p>

      <fieldset data-step="1" onKeyDown={onStepOneKey}>
        <legend tabIndex={-1}>
          <span className="qf-step">Step 1 of 2</span>
          What do you need covered?
        </legend>

        <div className="qf-row">
          <label htmlFor="line">Coverage</label>
          <select id="line" name="line" defaultValue={initialLine}>
            <option value="">Not sure yet</option>
            {lines.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="qf-row">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" type="text" required autoComplete="name" />
        </div>

        <div className="qf-two">
          <div className="qf-row">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" />
          </div>
          <div className="qf-row">
            <label htmlFor="zip">ZIP code</label>
            <input
              id="zip"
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

        <div className="qf-row">
          <label htmlFor="email">
            Email <span className="qf-opt">optional</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" />
        </div>

        <div className="qf-consent">
          <input id="consent" name="consent" type="checkbox" value="yes" required />
          <label htmlFor="consent">
            You may call or text me about this request at the number above. Message and data
            rates may apply, texts are not required to buy anything, and I can stop them any
            time by replying STOP.
          </label>
        </div>

        <div className="qf-actions">
          <button type="button" className="btn qf-jsonly" onClick={continueToDetails}>
            Continue
          </button>
          <p className="qf-note">
            Four fields is all we need to call you back. The next step is optional and it makes
            the quote more accurate.
          </p>
        </div>
      </fieldset>

      <fieldset data-step="2">
        <legend tabIndex={-1}>
          <span className="qf-step">Step 2 of 2</span>
          Anything that makes the quote sharper
        </legend>
        <p className="qf-optnote">All of this is optional. Skip it and we will ask on the call.</p>

        <div className="qf-row">
          <label htmlFor="address">Street address</label>
          <input id="address" name="address" type="text" autoComplete="street-address" />
        </div>
        <div className="qf-two">
          <div className="qf-row">
            <label htmlFor="current_carrier">Who covers you now</label>
            <input id="current_carrier" name="current_carrier" type="text" />
          </div>
          <div className="qf-row">
            <label htmlFor="renewal">When does it renew</label>
            <input id="renewal" name="renewal" type="text" placeholder="March, or not sure" />
          </div>
        </div>
        <div className="qf-row">
          <label htmlFor="notes">Anything else we should know</label>
          <textarea id="notes" name="notes" rows={4} />
        </div>

        <p className="qf-nodob">
          We are not asking for dates of birth, license numbers or vehicle identification
          numbers on a web form. Those come up on the call, with a person.
        </p>

        <div className="qf-actions">
          {/* disabled, not just hidden: a hidden submit is still the form's
              default button and Enter on step one would fire it. */}
          <button type="submit" className="btn" disabled={(ready && step !== 2) || state === "sending"}>
            {state === "sending" ? "Sending" : "Send my request"}
          </button>
          <button type="button" className="btn ghost qf-jsonly" onClick={() => goTo(1)}>
            Back
          </button>
        </div>
      </fieldset>

      {/* No JS: both fieldsets are visible because `hidden` is only applied by
          React state, which never runs. One submit, everything posts. */}
      <noscript>
        <p className="qf-noscript">
          JavaScript is off, which is fine. Everything is on one page, so fill in what you can
          and press Send. It all goes at once.
        </p>
      </noscript>

      {state === "error" ? (
        <p className="qf-error" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  );
}
