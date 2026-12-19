import PolicyLayout, {
  P,
  UL,
  A,
  ContactBlock,
} from "../components/legal/PolicyLayout";
import { SITE } from "../data/siteInfo";

const sections = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <P>
          {SITE.name} is an online fragrance retailer serving customers{" "}
          {SITE.delivery.coverage}. We are the data controller for the personal
          information described in this policy, which means we decide how and
          why it is used.
        </P>
        <P>
          We handle personal data in line with the Nigeria Data Protection Act
          2023 (NDPA) and the regulations issued by the Nigeria Data Protection
          Commission (NDPC).
        </P>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <P>
          We only collect what we need to run the store and look after your
          orders.
        </P>
        <UL>
          <li>
            <strong>Contact and delivery details:</strong> your name, email
            address, phone number and delivery address.
          </li>
          <li>
            <strong>Order details:</strong> the products you buy, order totals,
            order status and delivery updates.
          </li>
          <li>
            <strong>Payment confirmation:</strong> whether a payment succeeded,
            plus a transaction reference from Paystack. We do not see or store
            your full card number, PIN or CVV.
          </li>
          <li>
            <strong>Messages you send us:</strong> emails, calls, WhatsApp chats
            and contact form entries.
          </li>
          <li>
            <strong>Shopping activity:</strong> items in your bag and wishlist.
          </li>
          <li>
            <strong>Device and usage data:</strong> browser type, pages visited
            and approximate location, only where you allow analytics cookies.
            See our <A to="/consent">Consent Policy</A>.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use your information",
    body: (
      <>
        <P>
          We use your information for the following purposes and on the
          following legal bases:
        </P>
        <UL>
          <li>
            <strong>To fulfil your order</strong> (contract): processing
            payment, packing, delivering, and handling returns or refunds.
          </li>
          <li>
            <strong>To keep you updated</strong> (contract): order
            confirmations, tracking and delivery messages.
          </li>
          <li>
            <strong>To provide support</strong> (contract and legitimate
            interest): answering questions and resolving complaints.
          </li>
          <li>
            <strong>To prevent fraud and keep the site secure</strong>{" "}
            (legitimate interest).
          </li>
          <li>
            <strong>To meet legal duties</strong> (legal obligation):
            accounting, tax and regulatory records.
          </li>
          <li>
            <strong>To send offers and news</strong> (consent): only if you opt
            in. You can withdraw consent at any time.
          </li>
          <li>
            <strong>To understand how the site is used</strong> (consent):
            through analytics cookies, only if you accept them.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "who-we-share-with",
    title: "Who we share it with",
    body: (
      <>
        <P>
          We do not sell your personal data. We share it only with people who
          help us serve you:
        </P>
        <UL>
          <li>
            <strong>Paystack</strong>, our payment processor, to take and
            confirm your payment.
          </li>
          <li>
            <strong>Delivery partners</strong>, who receive your name, phone
            number and delivery address so they can deliver your order.
          </li>
          <li>
            <strong>Technology providers</strong> that host the website, send
            emails or provide analytics, under terms that require them to
            protect your data.
          </li>
          <li>
            <strong>Authorities and advisers</strong> where the law requires it,
            or where we need professional advice to protect our legal rights.
          </li>
        </UL>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <P>
        Payments are processed by Paystack on its secure payment page. Your card
        or bank details go to Paystack and are handled under its own privacy
        policy and security standards. {SITE.name} only receives confirmation
        that your payment went through.
      </P>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <P>
        We keep personal data only as long as we need it for the purposes above.
        Order and accounting records are generally kept for up to six years to
        meet tax and legal requirements. Support messages are kept for as long
        as needed to resolve your request and handle any follow-up. When data is
        no longer needed, we delete it or anonymise it.
      </P>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <P>
        We use sensible technical and organisational measures to protect your
        data, including encrypted connections (HTTPS), restricted access to
        customer records, and trusted service providers. No system is completely
        secure, so if we ever become aware of a breach that puts your rights at
        risk, we will act quickly and notify you and the NDPC where the law
        requires.
      </P>
    ),
  },
  {
    id: "transfers",
    title: "Data stored outside Nigeria",
    body: (
      <P>
        Some of our technology providers may store or process data on servers
        outside Nigeria. Where that happens, we take steps to make sure your
        data stays protected to the standard the NDPA requires.
      </P>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <P>Under the NDPA you have the right to:</P>
        <UL>
          <li>
            be informed about how your data is used, which is the purpose of
            this policy;
          </li>
          <li>ask for a copy of the personal data we hold about you;</li>
          <li>ask us to correct data that is wrong or incomplete;</li>
          <li>
            ask us to delete your data, where we no longer have a reason to keep
            it;
          </li>
          <li>
            ask us to restrict or stop certain uses, including direct marketing;
          </li>
          <li>receive your data in a portable format, where it applies;</li>
          <li>
            withdraw consent at any time, without affecting what we did before
            you withdrew it.
          </li>
        </UL>
        <P>
          To use any of these rights, email{" "}
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A>. We may ask you to
          confirm your identity first, and we aim to reply within 30 days.
        </P>
        <P>
          If you are not happy with how we handle your data, please talk to us
          first. You also have the right to complain to the Nigeria Data
          Protection Commission.
        </P>
      </>
    ),
  },
  {
    id: "marketing",
    title: "Marketing messages",
    body: (
      <P>
        We only send promotional emails or messages if you have agreed to
        receive them. Every marketing message includes a way to unsubscribe, or
        you can contact us at any time to opt out. Order and delivery messages
        are not marketing and will still be sent.
      </P>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <P>
        Our store is intended for adults aged 18 and over. We do not knowingly
        collect data from children. If you believe a child has given us their
        data, contact us and we will delete it.
      </P>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <P>
        We may update this policy from time to time. The date at the top of the
        page shows when it last changed. If we make a significant change, we
        will make it clear on the website.
      </P>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <>
        <P>Questions about this policy or your data? Reach us here:</P>
        <ContactBlock />
      </>
    ),
  },
];

export default function PersonalData() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      intro="What personal information we collect when you shop with us, why we need it, and the control you have over it."
      sections={sections}
    />
  );
}
