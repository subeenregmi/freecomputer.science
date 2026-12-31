const FIRST_CEILING = 16;
export const MOST_IN_FLIGHT = 20;
const ROUNDS_ALREADY_RUN = 26;

export const createSender = (random: () => number) => {
	let ceiling = FIRST_CEILING;
	const sender = {
		inFlight: 1,
		next: 1,
		sent: 0,
		resent: 0,
		lost: [] as number[],
		history: [] as number[],
		sendRound: (loss: number) => {
			const hadLoss = sender.lost.length > 0;
			sender.sent += Math.floor(sender.inFlight);
			sender.history.push(sender.inFlight);
			sender.resent += sender.lost.length;
			sender.next += Math.floor(sender.inFlight) - sender.lost.length;

			if (hadLoss) {
				ceiling = Math.max(sender.inFlight / 2, 2);
				sender.inFlight = ceiling;
			} else if (sender.inFlight < ceiling) {
				sender.inFlight *= 2;
			} else {
				sender.inFlight += 1;
			}
			sender.inFlight = Math.min(sender.inFlight, MOST_IN_FLIGHT);
			sender.lost = Array.from(
				{ length: Math.floor(sender.inFlight) },
				(_, index) => index,
			).filter(() => random() < loss);
		},
		restart: (loss: number) => {
			ceiling = FIRST_CEILING;
			sender.inFlight = 1;
			sender.resent = 0;
			sender.sent = 0;
			sender.lost = [];
			sender.history = [];
			for (let round = 0; round < ROUNDS_ALREADY_RUN; round++) {
				sender.sendRound(loss);
			}
		},
	};

	return sender;
};
