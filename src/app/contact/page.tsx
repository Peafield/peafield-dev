import ContactForm from "@/components/ContactForm";
import Container from "@/components/Container";

// Rendered per request so the Turnstile site key is read from the runtime
// environment (Coolify) rather than baked in at build time.
export const dynamic = "force-dynamic";

const ContactPage = () => {
  return (
    <Container className="p-6">
      <ContactForm turnstileSiteKey={process.env.TURNSTILE_SITE_KEY} />
    </Container>
  );
};

export default ContactPage;
