import React , {useEffect}from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian_en from "react-date-object/locales/gregorian_en";

interface FilterState {
  trx: {
    amountMin: string;
    amountMax: string;
    date: string;
  };
  trc20: {
    amountMin: string;
    amountMax: string;
    date: string;
  };
}

interface Props {
  language: "fa" | "en";
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}


const LanguageSensitiveDatePicker: React.FC<Props> = ({
  language,
  filters,
  setFilters,
}) => {
  const isPersian = language === "fa";

  const handleChange = (date: DateObject | null) => {
    if (!date) return;

    // ذخیره تاریخ به همان فرمت تقویم فعلی
    const formattedDate = language === "fa"
    ? date.format("YYYY-MM-DD") // شمسی ذخیره میشه
    : date.convert(gregorian).format("YYYY-MM-DD"); // میلادی ذخیره میشه

  setFilters((prev) => ({
    ...prev,
    trx: {
      ...prev.trx,
      date: formattedDate,
    },
  }));
};
useEffect(() => {
  // ریست تاریخ‌ها به محض تغییر زبان
  setFilters((prev) => ({
    ...prev,
    trx: { ...prev.trx, date: "" },
    trc20: { ...prev.trc20, date: "" },
  }));
}, [language]);
  const getDateValue = () => {
    if (!filters.trx.date) return null;

    try {
      return new DateObject({
        date: filters.trx.date,
        calendar: isPersian ? persian : gregorian,
        locale: isPersian ? persian_fa : gregorian_en,
        format: "YYYY-MM-DD",
      });
    } catch {
      return null;
    }
  };

  return (
    <div className="w-full">
      <label className="text-xs text-gray-600 dark:text-gray-400">
        {isPersian ? "تاریخ تراکنش:" : "Transaction Date:"}
      </label>
      <DatePicker
        value={getDateValue()}
        calendar={isPersian ? persian : gregorian}
        locale={isPersian ? persian_fa : gregorian_en}
        onChange={handleChange}
        inputClass="w-full px-2 py-1 text-xs border rounded"
        calendarPosition="bottom-right"
        format="YYYY-MM-DD"
      />
    </div>
  );
};

export default LanguageSensitiveDatePicker;





export function convertToGregorian(dateStr: string): string {
  try {
    const persianDate = new DateObject({
      date: dateStr,
      calendar: persian,
    });

    return persianDate.convert(gregorian).format("YYYY-MM-DD");
  } catch (e) {
    console.error("Failed to convert date to Gregorian:", e);
    return "";
  }
}
