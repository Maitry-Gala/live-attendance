import { z } from "zod";

export const createClassSchema =z.object({
    className: z.string()
});