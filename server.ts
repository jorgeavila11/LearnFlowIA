import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no ambiente.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Erro desconhecido ao consultar Gemini AI.';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 500, message: 'Chave da API Gemini não configurada em Settings > Secrets.' };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return { status: 403, message: 'Permissão negada na API Gemini. Verifique sua chave em Settings > Secrets.' };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'Limite de uso da API Gemini atingido. Tente novamente em instantes.' };
  }
  return { status: 500, message: msg };
}

const app = express();
app.use(express.json({ limit: '2mb' }));

// 1. Generate Flashcards from topic/lesson content
app.post('/api/ai/generate-flashcards', async (req: Request, res: Response) => {
  try {
    const { topic, subject, content, existingQuestions } = req.body as {
      topic?: string;
      subject?: string;
      content?: string;
      existingQuestions?: string[];
    };

    if (!topic && !content) {
      res.status(400).json({ error: 'Informe um tema ou conteúdo da aula.' });
      return;
    }

    const ai = getAiClient();
    const promptText = `Você é um tutor especialista em aprendizado ativo e revisão espaçada (LearnFlow AI).
Disciplina: ${subject || 'Geral'}
Tema/Aula: ${topic || 'Estudo dirigido'}
Conteúdo base: ${content || topic}
Perguntas já existentes no baralho (evite repetir): ${(existingQuestions || []).join(' | ')}

Gere exatamente 3 flashcards de alta qualidade em Português (Brasil), objetivos e claros para revisão espaçada.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  tag: { type: Type.STRING, description: 'Categoria curta, ex: Camada de Transporte • Gerado IA' },
                  q: { type: Type.STRING, description: 'Pergunta clara na frente do cartão' },
                  a: { type: Type.STRING, description: 'Resposta objetiva e precisa no verso' },
                },
                required: ['tag', 'q', 'a'],
              },
            },
          },
          required: ['cards'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"cards":[]}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Generate Mind Map from topic/lesson content
app.post('/api/ai/generate-mindmap', async (req: Request, res: Response) => {
  try {
    const { topic, subject, content } = req.body as {
      topic?: string;
      subject?: string;
      content?: string;
    };

    if (!topic && !content) {
      res.status(400).json({ error: 'Informe um tema ou conteúdo para gerar o mapa mental.' });
      return;
    }

    const ai = getAiClient();
    const promptText = `Você é um arquiteto de conhecimento educacional (LearnFlow AI).
Crie um mapa mental hierárquico estruturado em Português (Brasil) sobre:
Disciplina: ${subject || 'Geral'}
Tema: ${topic}
Conteúdo base: ${content || topic}

Estruture exatamente 3 ramos principais (branches) com 2 a 3 nós filhos (nodes) cada, equilibrando fundamentos, ponto crítico de atenção/revisão, e aplicações práticas.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            centralTitle: { type: Type.STRING },
            centralCategory: { type: Type.STRING },
            centralDesc: { type: Type.STRING },
            branches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  tone: { type: Type.STRING, description: 'Use strictly one of: blue, amber, green' },
                  badge: { type: Type.STRING, description: 'Optional short callout like Ponto de atenção' },
                  nodes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        subtitle: { type: Type.STRING },
                        category: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ['title', 'subtitle', 'category', 'description'],
                    },
                  },
                },
                required: ['title', 'category', 'description', 'tone', 'nodes'],
              },
            },
          },
          required: ['centralTitle', 'centralCategory', 'centralDesc', 'branches'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Generate Diagnostic Quiz
app.post('/api/ai/generate-quiz', async (req: Request, res: Response) => {
  try {
    const { topic, subject, content } = req.body as {
      topic?: string;
      subject?: string;
      content?: string;
    };

    const ai = getAiClient();
    const promptText = `Crie um quiz diagnóstico com 5 questões de múltipla escolha em Português (Brasil) para testar compreensão real.
Disciplina: ${subject || 'Geral'}
Tema: ${topic || 'Modelo OSI e TCP/IP'}
Conteúdo: ${content || topic || 'Redes de computadores, modelo OSI, TCP/IP, protocolos.'}

Cada questão deve ter 4 alternativas objetivas, o índice correto (0 a 3), explicação clara e uma tag de subtópico.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  topicTag: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'topicTag'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"questions":[]}').trim());
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Full Admin Lesson AI Pipeline Bundle
app.post('/api/ai/generate-lesson-bundle', async (req: Request, res: Response) => {
  try {
    const { subject, day, format, title, content, options } = req.body as {
      subject: string;
      day: string;
      format: string;
      title: string;
      content: string;
      options: { summary: boolean; mindmap: boolean; flashcards: boolean; quiz: boolean };
    };

    if (!title || !content) {
      res.status(400).json({ error: 'Título e conteúdo base são obrigatórios.' });
      return;
    }

    const ai = getAiClient();
    const promptText = `Você é a esteira de inteligência educacional LearnFlow AI.
Transforme esta aula em um pacote integrado de estudo em Português (Brasil):
Disciplina: ${subject}
Dia: ${day}
Formato: ${format}
Título: ${title}
Conteúdo: ${content}

Gere:
1. summary: resumo estruturado (título curto, síntese em 2-3 frases, tempo de leitura ex "4 min", e 4 pontos-chave objetivos).
2. mindmap: mapa mental com conceito central e 3 ramos (tones: "blue", "amber", "green") com 2 a 3 nós cada.
3. flashcards: 4 flashcards objetivos (tag, q, a).
4. quiz: 3 questões diagnósticas (question, 4 options, correctIndex 0-3, explanation, topicTag).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                overview: { type: Type.STRING },
                readTime: { type: Type.STRING },
                keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['headline', 'overview', 'readTime', 'keyPoints'],
            },
            mindmap: {
              type: Type.OBJECT,
              properties: {
                centralTitle: { type: Type.STRING },
                centralCategory: { type: Type.STRING },
                centralDesc: { type: Type.STRING },
                branches: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      description: { type: Type.STRING },
                      tone: { type: Type.STRING },
                      nodes: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            subtitle: { type: Type.STRING },
                            category: { type: Type.STRING },
                            description: { type: Type.STRING },
                          },
                          required: ['title', 'subtitle', 'category', 'description'],
                        },
                      },
                    },
                    required: ['title', 'category', 'description', 'tone', 'nodes'],
                  },
                },
              },
              required: ['centralTitle', 'centralCategory', 'centralDesc', 'branches'],
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  tag: { type: Type.STRING },
                  q: { type: Type.STRING },
                  a: { type: Type.STRING },
                },
                required: ['tag', 'q', 'a'],
              },
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  topicTag: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'topicTag'],
              },
            },
          },
          required: ['summary', 'mindmap', 'flashcards', 'quiz'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ options, ...parsed });
  } catch (err) {
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LearnFlow AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
