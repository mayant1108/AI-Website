# TODO - Mayant AI (Real-time Chat + Image)

- [x] Create task plan (TODO)
- [x] Add JWT auth middleware to protect `/api/chat` and `/api/image`
- [x] Update chat backend to accept conversation history and stream responses (SSE)
- [x] Update chat frontend to use token auth and render streamed output + better UX (auto-scroll, enter-to-send)
- [x] Improve image backend response parsing and make frontend show reliable result + errors
- [x] Update image frontend to use token auth and improved loading/error UI
- [x] Run & test:
  - [ ] Login → Chat (streaming works)
  - [ ] Login → Image generation works
  - [ ] Unauthorized requests blocked
