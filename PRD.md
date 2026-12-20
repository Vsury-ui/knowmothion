# Knowmotion — Product Requirements Document

**Version:** V1 draft  
**Product:** Knowmotion  
**Selected domain:** knowmotion.co.in (availability and price checked by user; registration planned)  
**Launch language:** English

Hindi is planned for V2; V1 narration and content are in English.

## 1. Product overview

Knowmotion is a SaaS product for educational creators, coaches, and subject matter experts who want to publish regularly without recording themselves. It turns an idea or source material into a narrated explainer video with animated diagrams, captions, and a scheduled Instagram post.

The creator-facing journey has four steps:

1. **Idea**
2. **Review storyboard**
3. **Generate video**
4. **Publish**

AI handles production. Creators can review and revise the storyboard and finished video without needing to understand the underlying production pipeline. The finished video must be approved before automatic Instagram publishing; the storyboard does not require formal approval.

## 2. Goals and audience

- Help educators, coaches, and experts turn their knowledge into clear short-form videos.
- Explain ideas using relevant motion graphics rather than decorative animation alone.
- Support regular Instagram publishing with an adjustable schedule and visible queue.
- Keep creative review and corrections simple.

## 3. Core user journey

### 3.1 Idea

The creator enters a topic, prompt, or source material, or asks the AI idea assistant for suggestions. They choose an idea and may provide simple direction such as audience, tone, and desired video length.

### 3.2 Review storyboard

The application generates an editable, scene-by-scene storyboard that combines narration and proposed visuals. The creator can edit it directly or request changes in plain language. A separate storyboard approval is not required.

### 3.3 Generate video

The application creates an English narrated explainer with relevant motion graphics and synchronized captions. The creator can preview it, request revisions, and download the completed video.

### 3.4 Publish

The creator reviews the finished video and selects **Approve video**. The video gains an **Approved** status. Once Instagram is connected and a schedule is configured, approved videos can be queued and published automatically. The creator can view and adjust the queue. Approval can be performed on an individual video or as a batch action for finished videos.

## 4. Functional requirements

### 4.1 Account and dashboard

- Provide account sign-in and session management.
- Allow a creator to create projects and return to saved drafts.
- Provide access to completed videos and scheduled posts.
- Show project, generation, and publishing status.
- Restrict access to a creator's own projects and content.

### 4.2 AI idea planning

- Accept a topic, prompt, or source material.
- Suggest video ideas and let the creator select one.
- Capture simple creative direction and save it with the project.

### 4.3 Script and storyboard

- Generate a combined script and storyboard with narration and visual descriptions for each scene.
- Let creators edit the script, scene content, and visual suggestions.
- Support conversational revisions, such as shortening an introduction or changing a scene.
- Allow creators to proceed without a formal storyboard approval action.

### 4.4 Creative controls and motion graphics

- Use one default, clean explainer animation style and offer multiple English voice options.
- Generate explainer visuals using animated text, icons, shapes, and illustrations.
- Support a dependable initial vocabulary of arrows, flows, comparisons, timelines, labels, and step-by-step diagrams.
- Make visuals relevant to the narrated concept.

### 4.5 Narration, captions, and video

- Generate English narration from the script and synchronize it with scenes.
- Support finished videos up to 60 seconds long.
- Generate captions aligned with narration and readable on a phone.
- Allow creators to preview the finished video and request revisions.
- Provide a downloadable finished video.

### 4.6 Approval and publishing

- Provide an **Approve video** button and an **Approved** status for a completed video.
- Allow individual approval and a batch **Approve and queue** action for finished videos. Incomplete videos are not eligible for batch approval.
- Allow only approved video versions into the automatic Instagram publishing queue.
- Connect a supported Instagram account and let the creator configure a publishing schedule, including daily posting.
- If Instagram is not connected or a schedule is not configured, keep approved videos in the dashboard until the creator completes setup.
- Display a visible queue with scheduled, published, and failed statuses; allow rescheduling and removal before publication.
- Keep an approved queued version unchanged when it is edited: create a new draft, and update the scheduled post only when the creator approves the revised version and chooses to replace the queued version.
- Show publishing failures and provide a way to retry or resolve them. If no approved video is available for a scheduled slot, do not publish an unapproved video; notify the creator.

### 4.7 Reliable generation

- Show generation progress and completion or failure status.
- Preserve the project if generation fails and provide a retry option.
- Make publishing failures visible and recoverable.

## 5. Non-functional requirements

- **Usability:** Keep the four-step workflow clear for nontechnical creators.
- **Quality:** Explain the topic coherently with relevant visuals, accurate narration, and legible captions.
- **Reliability:** Surface failures without losing the creator's work.
- **Privacy and access:** Protect account sessions and limit access to the owner's projects and media.
- **Creator control:** Show queued posts and permit changes before publication.

## 6. Technology stack

| Area | Technology | Purpose |
| --- | --- | --- |
| Web application | Next.js | Creator-facing application |
| Backend | Node.js | Application logic, generation orchestration, and scheduling |
| Database | MongoDB | Accounts, projects, video status, and publishing data |
| File and video storage | Cloudflare R2 | Store project assets and generated videos |
| Hosting | Vercel | Host the application |
| Authentication | Better Auth | Sign-in and sessions; the application enforces access controls |
| Ideas and storyboard | Gemini | Generate ideas, scripts, scene plans, and revisions |
| English narration | ElevenLabs | Generate voiceover and timing information |
| Motion graphics and rendering | Remotion | Render videos from reusable explainer animation templates |
| Instagram publishing | Meta Instagram API | Connect supported accounts and publish approved videos |

Gemini, ElevenLabs, and Remotion are the selected V1 tools. The team must create and test the explainer animation templates. The application manages the queue and scheduling around the publishing integration.

## 7. Quality criteria

Evaluate generated explainers during development for:

1. **Explanation quality:** Is the content accurate and clear?
2. **Animation relevance:** Do visuals help explain the narration?
3. **Caption readability:** Are captions legible on a phone?
4. **Pronunciation:** Are names, terms, and numbers spoken correctly?
5. **Revision effort:** How easily can a scene or narration be changed without unnecessarily redoing the video?

No separate technology selection pilot is planned.

## 8. V1 scope boundaries

**Included:** English-language explainers, one default animation style and a focused set of diagram types, storyboard review, final-video approval, individual and batch approval, download, Instagram scheduling and automatic publishing, account and dashboard, and reliable generation.

**Out of scope:** Usage tracking and billing, basic branding and brand-kit management, other launch languages, arbitrary cinematic animations, complex character animation, and mandatory storyboard approval.

## 9. Acceptance criteria

V1 is ready for an initial end-to-end demonstration when a creator can:

1. Sign in, create a project, and reopen a saved draft.
2. Enter a topic or source material and generate an editable combined script and storyboard.
3. Revise the storyboard without a formal approval step and generate an English narrated video with relevant explainer visuals and synchronized captions.
4. Preview, revise, and download the finished video.
5. Approve a finished video and see its Approved status; approve and queue a batch of eligible finished videos.
6. Connect a supported Instagram account, configure a schedule, and see approved videos in the queue.
7. Publish an approved queued video automatically at its scheduled time; never automatically publish an unapproved video.
8. Reschedule or remove a queued post and explicitly replace its approved version after revising and approving the replacement.
9. See clear generation and publishing failures and recover or retry without losing the project.

## 10. Open decisions and dependencies

- Confirm Meta's current account, permission, and application review requirements before launch.
- Create and connect an Instagram account during implementation; the user does not have one yet.
- Register knowmotion.co.in when ready. Registration is planned; the user reports that availability and price have been checked.
