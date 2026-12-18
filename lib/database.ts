import type { Story } from "./client-stories";
import type { Database as Generated } from "./database.types";
import type { estimate, Model } from "./domain";
import type { Language } from "./languages";

type ModelEstimate = ReturnType<typeof estimate> & {
  labels?: { wood?: string; finish?: string };
  deliveryLabel?: string;
  dimensions?: never;
};
export type InquirySnapshot =
  | ModelEstimate
  | {
      model?: never;
      price?: never;
      deliveryLabel?: never;
      dimensions: string | null;
    };

type Public = Generated["public"];
type Tables = Public["Tables"];
type Functions = Public["Functions"];
type WithRow<Table extends keyof Tables, Fields> = Omit<
  Tables[Table],
  "Row"
> & {
  Row: Omit<Tables[Table]["Row"], keyof Fields> & Fields;
};
type WithNullableArgs<Rpc, Keys extends PropertyKey> = Rpc extends {
  Args: infer Args;
}
  ? Omit<Rpc, "Args"> & {
      Args: {
        [Key in keyof Args]: Key extends Keys ? Args[Key] | null : Args[Key];
      };
    }
  : never;

// The generator cannot infer the shapes of JSONB values or SQL CHECK constraints.
export type Database = Omit<Generated, "public"> & {
  public: Omit<Public, "Tables" | "Functions"> & {
    Tables: Omit<Tables, "models" | "client_stories" | "inquiries"> & {
      models: WithRow<"models", Model>;
      client_stories: WithRow<"client_stories", Story>;
      inquiries: WithRow<
        "inquiries",
        { snapshot: InquirySnapshot; language: Language }
      >;
    };
    Functions: Omit<
      Functions,
      | "save_contacts"
      | "submit_inquiry"
      | "save_inquiry_quote"
      | "save_atelier_quote"
      | "confirm_atelier_deposit"
      | "update_atelier_order"
    > & {
      confirm_atelier_deposit: WithNullableArgs<Functions["confirm_atelier_deposit"], "p_receipt">;
      update_atelier_order: WithNullableArgs<Functions["update_atelier_order"], "p_assigned">;
      save_contacts: WithNullableArgs<
        Functions["save_contacts"],
        "p_instagram" | "p_phone" | "p_pinterest"
      >;
      submit_inquiry: WithNullableArgs<
        Functions["submit_inquiry"],
        "p_image" | "p_owner"
      >;
      save_inquiry_quote: WithNullableArgs<
        Functions["save_inquiry_quote"],
        "p_table" | "p_delivery" | "p_paper"
      >;
      save_atelier_quote: WithNullableArgs<
        Functions["save_atelier_quote"],
        "p_table" | "p_delivery" | "p_paper"
      >;
    };
  };
};
