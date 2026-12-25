// The worker the site draws shaped line icons in: takes { id, jobs }, answers { id, out }, with null
// for an icon it could not draw. tools/build.mjs bundles it as public/data/icons/_shape.js.
import { drawShaped } from "../../../packages/style/src/engine.js";

self.onmessage = (e) => {
  const { id, jobs } = e.data;
  self.postMessage({
    id,
    out: jobs.map((job) => {
      try { return drawShaped(job); } catch (error) { console.error(`${job.name}: ${error}`); return null; }
    }),
  });
};
