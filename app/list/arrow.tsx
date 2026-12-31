export function Arrow({ isOutward = false }: { isOutward?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 10 10"
			className="inline-block size-[0.72em] shrink-0 self-center"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.4"
		>
			<path
				d={isOutward ? "M1.5 8.5 8 2M3 2h5v5" : "M0.5 5H9M5.5 1.5 9 5 5.5 8.5"}
			/>
		</svg>
	);
}
