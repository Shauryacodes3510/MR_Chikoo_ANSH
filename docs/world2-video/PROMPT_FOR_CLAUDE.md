Hi Claude! I'm making the lesson videos for MR Chikoo, a kids' AI and coding learning app. Its mascot is Mr Chikoo, a blue otter.

I've unzipped `MrChikoo_Video_Kit.zip`. It contains:
- `MASTER_VIDEO_GUIDE.md`: the style, the voices, setup, the pipeline and the rules. Read all of it first.
- `W4U1_LESSON_SCRIPTS.md`: the scripts for all 10 lessons of World 4 · Unit 1 plus a Unit Revision video. Lesson 1 is already done. Every video opens with "Pichli baar humne... seekha, is lesson mein... seekhenge".
- `REFERENCE_VIDEOS/`: (1) the finished Lesson 1, which you copy; (2) the motion-graphics style; (3) the 3D skit style.
- `MR_Chikoo/`: the project. The video code is in `MR_Chikoo/reels` (Remotion). Lesson 1 is `src/eli5/Eli5Hook.tsx` + `src/eli5/MG.tsx`.

My Gemini API key is already in `MR_Chikoo\.env`. Use it ONLY for voice lines through `reels/scripts/chikoo_voice.py`, and follow the cost-saving rules in section 5 of the guide: no image or video generation, no other paid APIs. Never print the key.

Please:
1. Read both .md files, then look at frames from the 3 reference videos so you know the exact look.
2. Check my laptop setup (section 4): Node, Python + numpy, ffmpeg with rubberband, and `npm install` in `reels`. Tell me anything I need to install.
3. Make the **Lesson 2** video by following the pipeline in section 7: voice JSON → record → mix → motion graphics → the 3D part → render.
4. Before you show me the video, pull frames and check them against section 9.
5. After I approve Lesson 2, we'll do Lessons 3 to 10 one by one, then the Unit 1 Revision video.

Keep every video under 60 seconds. Motion graphics are the main part; the 3D Shaurya + Chikoo skit only goes where the script puts it. Shaurya must sound like a funny 10-year-old, and Chikoo must keep his Indian accent. Ask me before doing anything that costs money beyond recording the voice lines.
