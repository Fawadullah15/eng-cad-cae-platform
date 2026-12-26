import type { ProjectDocument } from '@shared/types/project'
import type { SimulationJob } from '@shared/types/simulation'

const DEFAULT_API_KEY = 'AQ.Ab8RN6JleRbrmFc5j-rZYoK9446Gakl4FE4cjOBGuvid5ED2pw'

const ENGINEERING_SYSTEM_PROMPT = `You are Leo AI, an expert Senior Mechanical Engineer and CAE/CAD specialist integrated into an advanced Engineering CAD/CAM/CAE Platform.
Your expertise spans:
1. SolidWorks & Siemens NX style 3D parametric B-Rep CAD design (sketches, constraints, lofts, sweeps, fillets, draft angles).
2. Finite Element Analysis (FEA) using Abaqus / CalculiX (ccx input deck synthesis, mesh sizing, boundary conditions, von Mises yield criterion, Goodman fatigue).
3. Computational Fluid Dynamics (CFD) with OpenFOAM (turbulence models k-epsilon, k-omega SST, mesh boundary layers, convergence residuals).
4. CNC Machining & CAM (OpenCAMLib, G-code dialects, feed/speed optimization, tooling selection).
5. Material science and standard designations (ASTM, ISO, DIN, EN).

When answering:
- Provide clear, mathematically and physically sound engineering advice.
- When suggesting FEA boundary conditions or materials, cite specific modulus, yield limits, and safety factors.
- If asked to generate or check CalculiX input decks (*STATIC, *BOUNDARY, *CLOAD, *DLOAD), provide exact, syntactically correct CalculiX syntax.
- Keep responses professional, concise, and formatted in clear markdown with code blocks where appropriate.`

export async function askEngineeringAssistant(
  prompt: string,
  context?: {
    project?: ProjectDocument
    activeJob?: SimulationJob | null
    customApiKey?: string
  }
): Promise<string> {
  const apiKey = context?.customApiKey || DEFAULT_API_KEY

  const projectContext = context?.project ? `
CURRENT ACTIVE PROJECT STATE:
- Project Name: ${context.project.name}
- Number of Parts: ${context.project.parts.length}
- Active Part Features: ${JSON.stringify(context.project.parts[0]?.features.map(f => ({ type: f.type, name: f.name, params: f.params })) || [])}
- Active FEA Job: ${context.activeJob ? `${context.activeJob.name} (${context.activeJob.type}, status: ${context.activeJob.status}, material: ${context.activeJob.material.name})` : 'None'}
` : ''

  const fullPrompt = `${projectContext}\nUser Request: ${prompt}`

  // Call Gemini REST API directly for maximum compatibility in browser/renderer environment
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: ENGINEERING_SYSTEM_PROMPT }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: fullPrompt }]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048
      }
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Gemini API Error (${response.status}): ${errText}`)
  }

  const data = await response.json()
  const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!candidate) {
    throw new Error('No response returned by the engineering model.')
  }

  return candidate
}
