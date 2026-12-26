export type FieldApi = {
	name: string;
	state: {
		value: string | number;
		meta: { isValid: boolean; errors: Array<{ message?: string } | undefined> };
	};
	handleBlur: () => void;
	handleChange: (value: never) => void;
};
