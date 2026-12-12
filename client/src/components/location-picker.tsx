import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { COUNTRIES } from "@/lib/countries";

interface LocationPickerProps {
  city?: string | null;
  country?: string | null;
  onCityChange: (city: string) => void;
  onCountryChange: (country: string) => void;
}

function CountryCombobox({
  value,
  onChange,
}: {
  value?: string | null;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn(!value && "text-muted-foreground")}>
            {value || "Select country"}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search country…" />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup>
              {COUNTRIES.map((c) => (
                <CommandItem
                  key={c}
                  value={c}
                  onSelect={(selected) => {
                    onChange(selected === value ? "" : selected);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === c ? "opacity-100" : "opacity-0")} />
                  {c}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function CityCombobox({
  country,
  value,
  onChange,
}: {
  country?: string | null;
  value?: string | null;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery<{ cities: string[] }>({
    queryKey: ["/api/cities", country],
    queryFn: async () => {
      const res = await fetch(`/api/cities?country=${encodeURIComponent(country!)}`)
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    enabled: !!country,
    staleTime: 1000 * 60 * 60, // cache 1 hour per country
  });

  const cities = data?.cities ?? [];
  const disabled = !country;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between font-normal"
        >
          {isLoading ? (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading cities…
            </span>
          ) : (
            <span className={cn(!value && "text-muted-foreground")}>
              {value || (disabled ? "Select country first" : "Select city")}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search city…" />
          <CommandList>
            <CommandEmpty>No city found.</CommandEmpty>
            <CommandGroup>
              {cities.map((c) => (
                <CommandItem
                  key={c}
                  value={c}
                  onSelect={(selected) => {
                    onChange(selected === value ? "" : selected);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === c ? "opacity-100" : "opacity-0")} />
                  {c}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function LocationPicker({ city, country, onCityChange, onCountryChange }: LocationPickerProps) {
  // Clear city when country changes
  const handleCountryChange = (newCountry: string) => {
    if (newCountry !== country) {
      onCityChange("");
    }
    onCountryChange(newCountry);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium leading-none">Country</label>
        <CountryCombobox value={country} onChange={handleCountryChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium leading-none">City</label>
        <CityCombobox country={country} value={city} onChange={onCityChange} />
      </div>
    </div>
  );
}
