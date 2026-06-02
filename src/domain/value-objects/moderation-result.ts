export class ModerationResult {
    constructor(
        public readonly approved: boolean,
        public readonly reason?: string,
        public readonly category?: string,
    ) {}
}
