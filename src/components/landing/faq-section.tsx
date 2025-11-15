import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

const faqs = [
  {
    question: "How does Acc-xcel work?",
    answer:
      "Acc-xcel uses advanced AI to automatically fill your spreadsheets with real-time data. Simply ask questions in natural language, and our AI searches the web, extracts relevant information, and populates your cells automatically. It's like Excel, but accelerated with AI.",
  },
  {
    question: "What data sources does it use?",
    answer:
      "Our AI searches across the entire web to find the most up-to-date and accurate information. It can extract data from websites, databases, and various online sources to ensure you get the latest information for your spreadsheets.",
  },
  {
    question: "Can I import my existing Excel files?",
    answer:
      "Yes! You can import your existing Excel spreadsheets and continue working with them. We also support exporting your work back to Excel format, ensuring seamless compatibility with your existing workflow.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Absolutely. We take data security seriously. All your data is encrypted in transit and at rest. Enterprise plans also include SSO, advanced security features, and custom SLAs for additional protection.",
  },
  {
    question: "Can multiple people work on the same spreadsheet?",
    answer:
      "Yes! Our Pro and Enterprise plans support real-time collaboration. Multiple team members can work on the same spreadsheet simultaneously, with changes syncing instantly across all devices.",
  },
  {
    question: "What happens if I exceed my query limit?",
    answer:
      "If you exceed your monthly query limit, you'll be notified and can upgrade to a higher plan. Free plan users can upgrade to Pro, and Pro users can contact us for Enterprise options with unlimited queries.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-t bg-muted/30 py-16 md:py-32">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to know about Acc-xcel
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index + 1}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}

