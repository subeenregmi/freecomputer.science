import {
	type RefObject,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import {
	useLocation,
	useNavigate,
	useNavigationType,
	useSearchParams,
} from "react-router";
import type { FullList } from "@/routes/list.ts";

const ADDRESS_DELAY_MS = 300;

const returnTo = (place: number | null) => {
	if (place !== null) scrollTo(0, place);
};

const useFullList = (isNeeded: boolean) => {
	const [list, setList] = useState<FullList | null>(null);
	const [hasFailed, setHasFailed] = useState(false);
	const isRequested = useRef(false);

	const loadList = useCallback(async () => {
		if (isRequested.current) return;

		isRequested.current = true;
		setHasFailed(false);
		try {
			const answer = await fetch("/list.json");
			if (!answer.ok) throw new Error(`/list.json gave ${answer.status}`);
			setList(await answer.json());
		} catch {
			isRequested.current = false;
			setHasFailed(true);
		}
	}, []);

	useEffect(() => {
		if (isNeeded) loadList();
	}, [isNeeded, loadList]);

	return { list, hasFailed, loadList };
};

export const useSearch = (main: RefObject<HTMLElement | null>) => {
	const { key, pathname } = useLocation();
	const navigate = useNavigate();
	const navigationType = useNavigationType();
	const [address, setAddress] = useSearchParams();
	const addressQuery = address.get("q") ?? "";

	const [query, setQuery] = useState("");
	const isSearching = query.trim() !== "";
	const { list, hasFailed, loadList } = useFullList(isSearching);

	const shownVisit = useRef({ key: "", pathname });
	const isSavingSearch = useRef(false);
	const placeBeforeSearch = useRef<number | null>(null);
	const hasOwnHistoryEntry = useRef(false);

	useEffect(() => {
		if (shownVisit.current.key === key) return;

		const isNewPage = shownVisit.current.pathname !== pathname;
		const isHistoryStep = navigationType === "POP";
		const isFromSearchBox = isSavingSearch.current && !isHistoryStep;
		isSavingSearch.current = false;
		shownVisit.current = { key, pathname };
		if (isNewPage) placeBeforeSearch.current = null;
		if (isFromSearchBox) return;

		hasOwnHistoryEntry.current = false;
		setQuery(addressQuery);
		if (isHistoryStep && addressQuery === "") {
			returnTo(placeBeforeSearch.current);
		}
	}, [key, pathname, navigationType, addressQuery]);

	useEffect(() => {
		const wanted = query.trim();
		if (wanted === addressQuery.trim()) return;

		const saveToAddress = () => {
			const isCleared = wanted === "";
			if (isCleared && hasOwnHistoryEntry.current) {
				navigate(-1);
				return;
			}

			const isFirstSave = addressQuery === "";
			if (isFirstSave) hasOwnHistoryEntry.current = true;
			isSavingSearch.current = true;
			setAddress(isCleared ? {} : { q: query }, {
				replace: !isFirstSave,
				preventScrollReset: true,
			});
		};
		const pending = setTimeout(saveToAddress, ADDRESS_DELAY_MS);

		return () => clearTimeout(pending);
	}, [query, addressQuery, navigate, setAddress]);

	useLayoutEffect(() => {
		if (isSearching) main.current?.scrollIntoView();
		else returnTo(placeBeforeSearch.current);
	}, [isSearching, main]);

	const searchFor = (text: string) => {
		if (!isSearching) placeBeforeSearch.current = scrollY;
		setQuery(text);
	};

	return { query, isSearching, list, hasFailed, loadList, searchFor };
};
