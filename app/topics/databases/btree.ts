export type Node = { keys: number[]; children: Node[] };

export const emptyTree = (): Node => ({ keys: [], children: [] });

export const depthOf = (node: Node): number =>
	node.children.length === 0 ? 1 : 1 + depthOf(node.children[0]);

const slotOf = (node: Node, key: number) =>
	node.keys.filter((other) => other < key).length;

export const insertKey = (root: Node, key: number, mostKeys: number) => {
	const touched = new Set<Node>();
	const splits: number[] = [];

	const into = (node: Node): { key: number; right: Node } | null => {
		touched.add(node);
		const slot = slotOf(node, key);

		if (node.children.length === 0) {
			node.keys.splice(slot, 0, key);
		} else {
			const raised = into(node.children[slot]);
			if (raised) {
				node.keys.splice(slot, 0, raised.key);
				node.children.splice(slot + 1, 0, raised.right);
			}
		}
		if (node.keys.length <= mostKeys) return null;

		const middle = Math.floor(node.keys.length / 2);
		const raisedKey = node.keys[middle];
		const right = {
			keys: node.keys.splice(middle + 1),
			children: node.children.splice(middle + 1),
		};
		node.keys.pop();
		splits.push(raisedKey);
		touched.add(right);

		return { key: raisedKey, right };
	};

	const raised = into(root);
	if (!raised) return { root, touched, splits, isTaller: false };

	const taller = { keys: [raised.key], children: [root, raised.right] };
	touched.add(taller);

	return { root: taller, touched, splits, isTaller: true };
};

export const pathTo = (root: Node, key: number) => {
	const visited = new Set<Node>();
	let node: Node | undefined = root;
	while (node) {
		visited.add(node);
		if (node.keys.includes(key)) break;

		node = node.children[slotOf(node, key)];
	}

	return visited;
};
