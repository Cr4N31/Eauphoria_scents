import PolicyLayout, {
  P,
  UL,
  A,
  SubHeading,
  ContactBlock,
} from "../components/legal/PolicyLayout";
import { SITE } from "../data/siteInfo";

const { delivery, exchange, routes } = SITE;

const sections = [
  {
    id: "contact",
    title: "Contacting us",
    body: (
      <>
        <P>
          Our support team is available {SITE.supportHours}. We are happy to
          help with orders, deliveries, exchanges or fragrance advice.
        </P>
        <UL>
          <li>
            Phone and WhatsApp:{" "}
            <A href={`tel:${SITE.phoneIntl}`}>{SITE.phone}</A>
          </li>
          <li>
            Email: <A href={`mailto:${SITE.email}`}>{SITE.email}</A>
          </li>
        </UL>
        <P>
          Please include your order number when you contact us so we can help
          faster. We respond as quickly as we can.
        </P>
      </>
    ),
  },
  {
    id: "orders-payment",
    title: "Orders and payment",
    body: (
      <>
        <P>
          Payments are made securely through Paystack. Once your payment is
          confirmed, you will receive an order confirmation by email.
        </P>
        <P>
          Every order is carefully checked and processed before it is sent out.
          If you were charged but did not get a confirmation, wait a few
          minutes, check your spam folder, then contact us with your Paystack
          reference and we will sort it out.
        </P>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Delivery",
    body: (
      <>
        <P>
          We deliver {delivery.coverage} only. We do not currently ship
          internationally.
        </P>
        <UL>
          <li>Orders are processed {delivery.processingTime}.</li>
          <li>
            Delivery takes {delivery.deliveryTime}, whether you are in Lagos,
            Abuja or any other state.
          </li>
          <li>
            Delivery fees are calculated at checkout based on your location
            {delivery.freeShippingThreshold
              ? `, and delivery is free on orders above ${delivery.freeShippingThreshold}`
              : ""}
            .
          </li>
        </UL>
        <P>
          Delivery can occasionally be affected by public holidays, weather or
          courier delays. Please give a complete address and a phone number that
          will be answered, since couriers will call before delivery. If a
          delivery fails because of an incorrect address or no answer, we may
          need to charge a re-delivery fee.
        </P>
      </>
    ),
  },
  {
    id: "tracking",
    title: "Tracking your order",
    body: (
      <P>
        Use the <A to={routes.trackOrder}>Track Your Order</A> page with your
        order details to see where your package is. If the status has not
        changed in a day or two, contact us and we will check with the courier.
      </P>
    ),
  },
  {
    id: "cancellations",
    title: "Cancellations",
    body: (
      <P>
        Orders cannot be cancelled once they are placed, because we process them
        the same day. Please check your order carefully before you pay. If you
        change your mind, you can exchange your goods for items of the same
        value, as explained below.
      </P>
    ),
  },
  {
    id: "exchanges",
    title: "Exchanges",
    body: (
      <>
        <P>
          Fragrances are personal items, so we handle exchanges carefully. You
          can exchange goods for items of the same value under these conditions:
        </P>
        <UL>
          <li>The item is unopened, unused and in its original packaging.</li>
          <li>You contact us within {exchange.windowDays} days of delivery.</li>
        </UL>
        <SubHeading>How to request an exchange</SubHeading>
        <P>
          Message us on WhatsApp at <A href={SITE.whatsappUrl}>{SITE.phone}</A>{" "}
          or email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> with your
          order number and the item you would like instead. We will confirm
          whether the exchange can go ahead and explain the next steps.
        </P>
      </>
    ),
  },
  {
    id: "damaged",
    title: "Damaged or wrong items",
    body: (
      <P>
        Please check your parcel when it arrives. If something is damaged or not
        what you ordered, contact us within {exchange.reportDamageHours} hours
        of delivery with clear photos of the product and packaging, and we will
        arrange a replacement or exchange.
      </P>
    ),
  },
  {
    id: "refunds",
    title: "Refunds",
    body: (
      <>
        <P>
          We do not offer refunds. Every order is carefully checked and
          processed before it is sent out, so we make sure you receive exactly
          what you ordered. If you need a different item, you can exchange for
          goods of the same value.
        </P>
        <P>
          If you are charged twice or a payment goes through by mistake, contact
          us straight away and we will put it right.
        </P>
      </>
    ),
  },
  {
    id: "authenticity",
    title: "Authenticity",
    body: (
      <P>
        We sell genuine fragrances. If you ever doubt the authenticity of a
        product you bought from us, contact us straight away and we will look
        into it.
      </P>
    ),
  },
  {
    id: "complaints",
    title: "Complaints",
    body: (
      <>
        <P>
          If we get something wrong, tell us. Write to{" "}
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A> or message us on
          WhatsApp with what happened and what you would like us to do. We will
          review it and respond as quickly as we can.
        </P>
        <ContactBlock />
      </>
    ),
  },
];

export default function CustomerService() {
  return (
    <PolicyLayout
      title="Customer Service Policy"
      intro="How we handle orders, delivery, exchanges and refunds, and how to reach us when you need help."
      sections={sections}
    />
  );
}
