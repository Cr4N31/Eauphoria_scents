import { motion, useReducedMotion } from "motion/react";

function FlowSection({
  as = "div",
  children,
  className,
  delay = 0,
  once = true,
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const MotionElement = motion[as] ?? motion.div;

  return (
    <MotionElement
      className={className}
      initial={shouldReduceMotion ? false : { y: 30 }}
      whileInView={shouldReduceMotion ? undefined : { y: 0 }}
      viewport={{ amount: 0.15, once }}
      transition={{ type: "spring", stiffness: 75, damping: 22, delay }}
      {...props}
    >
      {children}
    </MotionElement>
  );
}

export default FlowSection;
