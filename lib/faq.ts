/**
 * Landing-page FAQ. Spec 05 turns this array into FAQPage JSON-LD, so each
 * answer stays plain text with no markup.
 */

export type FaqItem = {
  question: string;
  answer: string;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How do I install Agoras?",
    answer:
      "pip install agoras installs the command-line tool and the four libraries it depends on: agoras-platforms, agoras-core, agoras-media, and agoras-common. That one package is the usual install. A lower layer can be installed on its own for a Python integration that leaves out the CLI.",
  },
  {
    question: "Which Python version does Agoras require?",
    answer: "Agoras requires Python 3.10 or newer.",
  },
  {
    question: "Which social networks does Agoras support?",
    answer:
      "Agoras publishes and deletes posts on X, Facebook, Instagram, LinkedIn, Discord, YouTube, TikTok, Threads, Telegram, and WhatsApp. Each network has its own guide and its own set of actions.",
  },
  {
    question: "How are credentials stored?",
    answer:
      "Authorize once per platform. Agoras stores the encrypted tokens in ~/.agoras/tokens/. Post, thread, video, and delete commands load those tokens, and OAuth platforms refresh them automatically. Credential flags belong on authorize.",
  },
  {
    question: "Can I run Agoras from GitHub Actions?",
    answer:
      "Yes. The same commands run on a laptop and in CI, using a content file or environment variables. The agoras-actions repository provides a GitHub Action for that workflow.",
  },
  {
    question: "What license is Agoras released under?",
    answer:
      "Agoras is free software under the GNU General Public License v3 or later (GPLv3).",
  },
  {
    question: "How do I migrate from Agoras 1.x?",
    answer:
      "Agoras 2.0 replaced agoras publish with a platform-first CLI, such as agoras x post, and split the project into five packages, so Python import paths changed. The legacy publish command was removed in 3.0. The migration guide covers installation, imports, commands, and automation.",
  },
];
