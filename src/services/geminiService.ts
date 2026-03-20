import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generatePaymentReminder = async (customerName: string, amount: number, dueDate: string, description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Gere uma mensagem elegante e profissional de lembrete de pagamento pendente para o cliente ${customerName}. 
      Valor: R$ ${amount.toFixed(2)}. 
      Vencimento: ${dueDate}. 
      Descrição: ${description}. 
      A mensagem deve ser amigável, mas clara sobre o pagamento pendente. Inclua uma saudação e uma despedida profissional. 
      Retorne apenas o texto da mensagem.`,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating reminder:", error);
    return `Olá ${customerName}, lembramos que o pagamento de R$ ${amount.toFixed(2)} referente a ${description} vence em ${dueDate}. Por favor, desconsidere se já efetuou o pagamento.`;
  }
};

export const generateBatchReminders = async (payments: any[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Gere mensagens de lembrete de pagamento para os seguintes clientes com pagamentos vencidos:
      ${payments.map(p => `- ID: ${p.id}, Cliente: ${p.customerName}, Valor: R$ ${p.amount.toFixed(2)}, Vencimento: ${p.dueDate}, Descrição: ${p.description}`).join('\n')}
      
      As mensagens devem ser profissionais, amigáveis e claras. 
      Retorne um objeto JSON contendo um array de objetos, cada um com 'paymentId' (usando o ID fornecido acima) e 'message'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reminders: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  paymentId: { type: Type.STRING },
                  message: { type: Type.STRING }
                },
                required: ["paymentId", "message"]
              }
            }
          },
          required: ["reminders"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"reminders": []}');
    return result.reminders;
  } catch (error) {
    console.error("Error generating batch reminders:", error);
    return payments.map(p => ({
      paymentId: p.id,
      message: `Olá ${p.customerName}, lembramos que o pagamento de R$ ${p.amount.toFixed(2)} referente a ${p.description} venceu em ${p.dueDate}. Por favor, desconsidere se já efetuou o pagamento.`
    }));
  }
};
