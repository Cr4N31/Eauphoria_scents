import PolicyLayout, {
  P,
  UL,
  A,
  SubHeading,
  ContactBlock,
} from "../components/legal/PolicyLayout";
import { SITE } from "../data/siteInfo";

const { delivery, returns, routes } = SITE;

const sections = [
  {
    id: "contact",
    title: "Contacting us",
    body: (
      <>
        <P>
          We are happy to help with orders, deliveries, returns or fragrance
          advice.
        </P>
        <UL>
          <li>
            Email: <A href={`mailto:${SITE.email}`}>{SITE.email}</A>
          </li>
          <li>
            Phone or WhatsApp:{" "}
            <A href={`tel:${SITE.phoneIntl}`}>{SITE.phone}</A>
          </li>
          <li>Support hours: {SITE.supportHours}</li>
        </UL>
        <P>
          Please include your order number when you write to us so we can help
          faster. We aim to reply to emails within one working day.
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
          <li>Order processing: {delivery.processingTime}</li>
          <li>Lagos delivery: {delivery.lagosTime}</li>
          <li>Other states: {delivery.otherStatesTime}</li>
          <li>
            Delivery fees are calculated at checkout based on your location
            {delivery.freeShippingThreshold
              ? `, and delivery is free on orders above ${delivery.freeShippingThreshold}`
              : ""}
            .
          </li>
        </UL>
        <P>
          Delivery times are estimates and can be affected by public holidays,
          weather or courier delays. Please give a complete address and a phone
          number that will be answered on the day, since couriers will call
          before delivery. If a delivery fails because of an incorrect address
          or no answer, we may need to charge a re-delivery fee.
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
        changed in a few days, contact us and we will check with the courier.
      </P>
    ),
  },
  {
    id: "returns",
    title: "Returns and exchanges",
    body: (
      <>
        <P>
          Fragrances are personal items, so for hygiene and authenticity reasons
          we handle returns carefully.
        </P>
        <SubHeading>What we accept</SubHeading>
        <UL>
          <li>
            Unopened, unused and sealed items returned within{" "}
            {returns.windowDays} days of delivery, in their original packaging.
          </li>
          <li>
            Items that arrive damaged, leaking or different from what you
            ordered.
          </li>
        </UL>
        <SubHeading>What we cannot accept</SubHeading>
        <UL>
          <li>
            Bottles that have been opened, sprayed or tested, unless faulty.
          </li>
          <li>Items without their original packaging or seal.</li>
          <li>Change of mind after the return window has passed.</li>
        </UL>
        <SubHeading>How to start a return</SubHeading>
        <P>
          Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> with your
          order number, the reason for the return and, for damaged or wrong
          items, clear photos of the product and packaging. We will confirm
          whether the return is approved and explain how to send the item back.
          {returns.customerPaysReturnShipping
            ? " Return shipping costs are paid by the customer, except where the item was faulty, damaged or incorrect."
            : " We cover return shipping for approved returns."}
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
        what you ordered, contact us within {returns.reportDamageHours} hours of
        delivery with photos. We will replace the item or refund you, depending
        on stock and your preference.
      </P>
    ),
  },
  {
    id: "refunds",
    title: "Refunds",
    body: (
      <P>
        Approved refunds are sent to the original payment method through
        Paystack. Once we receive and inspect a returned item, refunds are
        usually completed within {returns.refundDays}. Your bank may take extra
        time to show the money in your account.
      </P>
    ),
  },
  {
    id: "cancellations",
    title: "Cancelling an order",
    body: (
      <P>
        You can cancel before your order is dispatched by contacting us as soon
        as possible. Once it has been handed to the courier, it can no longer be
        cancelled, but you may be able to return it under the rules above.
      </P>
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
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A> with what happened
          and what you would like us to do. We will review it and respond as
          quickly as we can.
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
      intro="How we handle orders, delivery, returns and refunds, and how to reach us when you need help."
      sections={sections}
    />
  );
}
