"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";

export function Picker({
  label,
  value,
  items,
  onChoose,
  action,
}: {
  label: string;
  value?: string;
  items: [string, string, LucideIcon][];
  onChoose: (key: string) => void;
  action?: LucideIcon;
}) {
  const [, name, icon] = items.find(([key]) => key === value) ?? items[0];
  const Icon = action ?? icon;
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="picker" aria-label={label}>
        <Icon size={16} />
        <span>{action ? label : name}</span>
        <ChevronDown size={14} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="popup"
          align="end"
          sideOffset={9}
          collisionPadding={12}
        >
          {items.map(([id, text, ItemIcon]) => (
            <Menu.Item
              onSelect={() => onChoose(id)}
              key={id}
              data-selected={value === id}
            >
              <ItemIcon size={16} />
              {text}
              {value === id && <Check size={15} />}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
