import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

const faqs = [
  {
    question: "How does Acc-excl work?",
    answer:
      "Acc-excl is a spreadsheet-like tool for working with AI automations. Each column can research, extract, and process data automatically using internet and external tool integration. Connect your data source, upload a CSV or send webhooks, tell AI what to find, deploy research agents, and get enriched data back in minutes.",
  },
  {
    question: "Do I need any technical or coding experience to use Acc-excl?",
    answer:
      "No technical experience required! Acc-excl is designed to be intuitive and user-friendly. You can get started by uploading a CSV or connecting your data source, then simply tell the AI what information you want to find. The platform handles all the technical complexity for you.",
  },
  {
    question: "How do I create a new workflow?",
    answer:
      "Creating a workflow is simple. Start by uploading your data or connecting a data source. Then, define what information you want to find by telling the AI in natural language. You can use pre-built templates or create custom workflows. Deploy your research agents and watch as your data gets automatically enriched.",
  },
  {
    question: "What exactly is an AI agent in Acc-excl?",
    answer:
      "An AI agent in Acc-excl is an automated column that can research, extract, and process data. Each column acts as an independent agent that can search the web, scrape websites, call APIs, or perform AI analysis to enrich your data automatically.",
  },
  {
    question: "Can I use different types of inputs in my workflows?",
    answer:
      "Yes! Acc-excl supports multiple input types including CSV uploads, webhook integrations, and direct API connections. You can also connect various apps like Apollo, Tally, Slack, Instantly, Zapier, and more through API columns.",
  },
  {
    question: "How customizable are the AI agents?",
    answer:
      "AI agents are highly customizable. You can choose from different AI models (Claude, GPT-4, Gemini, Perplexity, Grok), configure web scraping parameters, set up custom API integrations, and define exactly what data to extract and how to process it.",
  },
  {
    question: "What types of tasks can I automate using Acc-excl?",
    answer:
      "You can automate a wide variety of tasks including lead research, company enrichment, LinkedIn profile finding, invoice compliance checking, marketing research, data extraction from websites, and much more. The platform is flexible enough to handle most data enrichment and research tasks.",
  },
  {
    question: "Can I integrate my own AI models or use third-party ones?",
    answer:
      "Acc-excl supports multiple AI models including Claude, GPT-4, Gemini, Perplexity Sonar, and Grok. You can choose which model to use for each column or workflow. Custom integrations are available for Business plan users.",
  },
  {
    question: "Is my data secure with Acc-excl?",
    answer:
      "Yes, we take data security seriously. All data is encrypted in transit and at rest. Business plans include additional security features and custom integrations. We follow industry best practices to keep your data safe.",
  },
  {
    question: "How do I test or debug my workflow before going live?",
    answer:
      "You can test your workflows on a small subset of data first. The platform shows you real-time status updates for each row being processed, so you can see exactly what's happening and debug any issues before processing your full dataset.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-t bg-muted/30 py-16 md:py-32">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Still not sure? Check out our FAQ section below or drop us a message.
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

