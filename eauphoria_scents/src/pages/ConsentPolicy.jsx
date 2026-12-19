import PolicyLayout, {
  P,
  UL,
  A,
  ContactBlock,
} from "../components/legal/PolicyLayout";
import { SITE } from "../data/siteInfo";
import { openConsentSettings } from "../utils/consent";

// Update these rows to match what the site actually sets. Remove a row if it is not used.
const CONSENT_TYPES = [
  {
    type: "Essential",
    purpose:
      "Keep your shopping bag, checkout and security working, and remember your consent choice.",
    examples: "Session and bag identifiers, consent record",
    duration: "Session to 12 months",
    control: "Always on",
  },
  {
    type: "Preferences",
    purpose: "Remember choices such as your wishlist and shop filters.",
    examples: "Wishlist items, filter settings",
    duration: "Up to 12 months",
    control: "Optional",
  },
  {
    type: "Analytics",
    purpose:
      "Show us which pages are visited so we can improve the site. Data is aggregated.",
    examples: "[CONFIRM: tool name, e.g. Google Analytics]",
    duration: "Up to 24 months",
    control: "Optional",
  },
  {
    type: "Marketing",
    purpose:
      "Measure ads or show relevant offers on other sites. Remove this row if you do not use any.",
    examples: "[CONFIRM: e.g. Meta Pixel, or none]",
    duration: "Up to 90 days",
    control: "Optional",
  },
];

function ConsentTable() {
  return (
    <div className="mb-4 overflow-x-auto rounded-xl border border-[#06503A]/15 bg-white/60">
      <table className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Cookies used on {SITE.name}</caption>
        <thead className="border-b border-[#06503A]/15 text-[#06503A]">
          <tr>
            <th scope="col" className="p-4 font-semibold">
              Type
            </th>
            <th scope="col" className="p-4 font-semibold">
              What it does
            </th>
            <th scope="col" className="p-4 font-semibold">
              Examples
            </th>
            <th scope="col" className="p-4 font-semibold">
              Lasts
            </th>
            <th scope="col" className="p-4 font-semibold">
              Your choice
            </th>
          </tr>
        </thead>
        <tbody className="align-top text-[#202020]/80">
          {CONSENT_TYPES.map((c) => (
            <tr
              key={c.type}
              className="border-b border-[#06503A]/10 last:border-0"
            >
              <th scope="row" className="p-4 font-semibold text-[#06503A]">
                {c.type}
              </th>
              <td className="p-4">{c.purpose}</td>
              <td className="p-4">{c.examples}</td>
              <td className="p-4">{c.duration}</td>
              <td className="p-4">{c.control}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const sections = [
  {
    id: "what-are-they",
    title: "What cookies are",
    body: (
      <P>
        Cookies are small text files saved on your phone or computer when you
        visit a website. They help the site work, remember your choices and, if
        you allow it, tell us how the site is being used. Similar technologies,
        such as local storage, are covered by this policy too.
      </P>
    ),
  },
  {
    id: "what-we-use",
    title: "Cookies we use",
    body: (
      <>
        <P>
          We group cookies into the categories below. Essential cookies are
          always on because the store cannot work without them. Everything else
          is off until you say yes.
        </P>
        <ConsentTable />
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party cookies",
    body: (
      <P>
        Paystack may set its own cookies when you pay, to process the payment
        and prevent fraud. If we use analytics or marketing tools, those
        providers may set cookies as well. We do not control third-party
        cookies, so please read their policies for details.
      </P>
    ),
  },
  {
    id: "your-choices",
    title: "Managing your choices",
    body: (
      <>
        <P>You can change your mind at any time:</P>
        <UL>
          <li>
            Use the button below to reopen our consent settings and update your
            choices.
          </li>
          <li>
            Change your browser settings to block or delete cookies. If you
            block essential cookies, parts of the store, such as the shopping
            bag and checkout, may stop working.
          </li>
        </UL>
        <button
          type="button"
          onClick={openConsentSettings}
          className="rounded-full bg-[#06503A] px-6 py-3 text-sm font-semibold text-[#F9F6ED] transition-colors hover:bg-[#043d2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B790]"
        >
          Open consent settings
        </button>
      </>
    ),
  },
  {
    id: "personal-data",
    title: "Your personal data",
    body: (
      <P>
        Some cookies collect personal data. How we handle it, and your rights
        over it, are explained in our <A to="/privacy">Privacy Policy</A>.
      </P>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <P>
        If we add or remove cookies, we will update this page and the date at
        the top. If a change needs your consent, we will ask again.
      </P>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <>
        <P>Questions about cookies? Get in touch:</P>
        <ContactBlock />
      </>
    ),
  },
];

export default function ConsentPolicy() {
  return (
    <PolicyLayout
      title="Consent Policy"
      intro="What cookies this site uses, why, and how you can choose which ones are allowed."
      sections={sections}
    />
  );
}
