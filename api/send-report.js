import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { leadData, pdfBase64, fileName } = req.body;

    if (!leadData || !pdfBase64) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    const pdfBuffer = Buffer.from(pdfBase64, 'base64');

    await resend.emails.send({
      from: 'Diagnóstico <onboarding@resend.dev>',
      to: ['seuemail@seudominio.com'],
      subject: `Novo diagnóstico recebido - ${leadData.company}`,
      html: `
        <h2>Novo lead recebido</h2>
        <p><strong>Nome:</strong> ${leadData.name}</p>
        <p><strong>Empresa:</strong> ${leadData.company}</p>
        <p><strong>Email:</strong> ${leadData.email}</p>
        <p><strong>Telefone:</strong> ${leadData.phone}</p>
        <p><strong>Faturamento Mensal:</strong> ${leadData.revenue}</p>
        <p><strong>Objetivo Principal:</strong> ${leadData.objective}</p>
      `,
      attachments: [
        {
          filename: fileName || 'diagnostico.pdf',
          content: pdfBuffer
        }
      ]
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao enviar email' });
  }
}
