export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {

  "public": {
          Tables: {
            "admin_members": {
                  Row: {
                    "active": boolean,"can_manage_staff": boolean,"display_name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"can_manage_staff"?: boolean,"display_name"?: string,"user_id": string
                  }
                  Update: {
                    "active"?: boolean,"can_manage_staff"?: boolean,"display_name"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"atelier_events": {
                  Row: {
                    "actor_name": string,"created_by": string,"details": NonNullable<Json>,"id": string,"inquiry_id": string,"kind": string,"occurred_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_name": string,"created_by": string,"details"?: NonNullable<Json>,"id"?: string,"inquiry_id": string,"kind": string,"occurred_at"?: string
                  }
                  Update: {
                    "actor_name"?: string,"created_by"?: string,"details"?: NonNullable<Json>,"id"?: string,"inquiry_id"?: string,"kind"?: string,"occurred_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "atelier_events_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "atelier_events_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"catalogue_display": {
                  Row: {
                    "model_ids": (string)[] | null,"photo_model_id": string | null,"photo_path": string | null,"saved_at": string,"slot": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "model_ids"?: (string)[] | null,"photo_model_id"?: string | null,"photo_path"?: string | null,"saved_at"?: string,"slot": string,"version"?: number
                  }
                  Update: {
                    "model_ids"?: (string)[] | null,"photo_model_id"?: string | null,"photo_path"?: string | null,"saved_at"?: string,"slot"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "catalogue_display_photo_model_id_fkey"
      columns: ["photo_model_id"]
isOneToOne: false
      referencedRelation: "models"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "catalogue_display_photo_model_id_fkey"
      columns: ["photo_model_id"]
isOneToOne: false
      referencedRelation: "published_catalogue_display"
      referencedColumns: ["photo_model_id"]
    }
                  ]
                },"client_stories": {
                  Row: {
                    "city": string,"consent": boolean,"created_at": string,"dimensions": string,"first_name": string,"id": string,"language": string,"model_id": string | null,"model_name": string,"original": string,"photos": (string)[],"published": boolean,"translations": NonNullable<Json>,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string,"consent"?: boolean,"created_at"?: string,"dimensions"?: string,"first_name"?: string,"id": string,"language": string,"model_id"?: string | null,"model_name"?: string,"original": string,"photos"?: (string)[],"published"?: boolean,"translations"?: NonNullable<Json>,"version"?: number
                  }
                  Update: {
                    "city"?: string,"consent"?: boolean,"created_at"?: string,"dimensions"?: string,"first_name"?: string,"id"?: string,"language"?: string,"model_id"?: string | null,"model_name"?: string,"original"?: string,"photos"?: (string)[],"published"?: boolean,"translations"?: NonNullable<Json>,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_stories_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "models"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_stories_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "published_catalogue_display"
      referencedColumns: ["photo_model_id"]
    }
                  ]
                },"contacts": {
                  Row: {
                    "created_at": string,"display_name": string,"id": string,"phone_e164": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"phone_e164": string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"phone_e164"?: string
                  }
                  Relationships: [

                  ]
                },"deposit_confirmations": {
                  Row: {
                    "acceptance_id": string,"actor_name": string,"created_at": string,"created_by": string,"order_id": string,"payload": NonNullable<Json>,"payment_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acceptance_id": string,"actor_name": string,"created_at"?: string,"created_by": string,"order_id": string,"payload": NonNullable<Json>,"payment_id"?: string | null
                  }
                  Update: {
                    "acceptance_id"?: string,"actor_name"?: string,"created_at"?: string,"created_by"?: string,"order_id"?: string,"payload"?: NonNullable<Json>,"payment_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "deposit_confirmations_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "atelier_acceptance_balances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deposit_confirmations_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "quote_acceptances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deposit_confirmations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "deposit_confirmations_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "atelier_order_balances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deposit_confirmations_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deposit_confirmations_payment_id_fkey"
      columns: ["payment_id"]
isOneToOne: false
      referencedRelation: "payments"
      referencedColumns: ["id"]
    }
                  ]
                },"follow_ups": {
                  Row: {
                    "assigned_name": string,"assigned_to": string,"completed_at": string | null,"completed_by": string | null,"completed_by_name": string | null,"created_at": string,"created_by": string,"due_on": string,"id": string,"inquiry_id": string,"note": string,"revision": number,"state": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_name": string,"assigned_to": string,"completed_at"?: string | null,"completed_by"?: string | null,"completed_by_name"?: string | null,"created_at"?: string,"created_by": string,"due_on": string,"id": string,"inquiry_id": string,"note"?: string,"revision"?: number,"state"?: string
                  }
                  Update: {
                    "assigned_name"?: string,"assigned_to"?: string,"completed_at"?: string | null,"completed_by"?: string | null,"completed_by_name"?: string | null,"created_at"?: string,"created_by"?: string,"due_on"?: string,"id"?: string,"inquiry_id"?: string,"note"?: string,"revision"?: number,"state"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "follow_ups_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "follow_ups_completed_by_fkey"
      columns: ["completed_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "follow_ups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "follow_ups_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"guide_placements": {
                  Row: {
                    "coffee": string | null,"dining": string | null,"home_first": string | null,"home_second": string | null,"id": number,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "coffee"?: string | null,"dining"?: string | null,"home_first"?: string | null,"home_second"?: string | null,"id"?: number,"version"?: number
                  }
                  Update: {
                    "coffee"?: string | null,"dining"?: string | null,"home_first"?: string | null,"home_second"?: string | null,"id"?: number,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "guide_placements_coffee_fkey"
      columns: ["coffee"]
isOneToOne: false
      referencedRelation: "guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_coffee_fkey"
      columns: ["coffee"]
isOneToOne: false
      referencedRelation: "published_guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_dining_fkey"
      columns: ["dining"]
isOneToOne: false
      referencedRelation: "guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_dining_fkey"
      columns: ["dining"]
isOneToOne: false
      referencedRelation: "published_guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_home_first_fkey"
      columns: ["home_first"]
isOneToOne: false
      referencedRelation: "guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_home_first_fkey"
      columns: ["home_first"]
isOneToOne: false
      referencedRelation: "published_guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_home_second_fkey"
      columns: ["home_second"]
isOneToOne: false
      referencedRelation: "guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_placements_home_second_fkey"
      columns: ["home_second"]
isOneToOne: false
      referencedRelation: "published_guides"
      referencedColumns: ["id"]
    }
                  ]
                },"guide_translations": {
                  Row: {
                    "draft": NonNullable<Json>,"guide_id": string,"language": string,"published": Json | null,"slug": string,"slug_locked": boolean,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "draft": NonNullable<Json>,"guide_id": string,"language": string,"published"?: Json | null,"slug": string,"slug_locked"?: boolean,"version"?: number
                  }
                  Update: {
                    "draft"?: NonNullable<Json>,"guide_id"?: string,"language"?: string,"published"?: Json | null,"slug"?: string,"slug_locked"?: boolean,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "guide_translations_guide_id_fkey"
      columns: ["guide_id"]
isOneToOne: false
      referencedRelation: "guides"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guide_translations_guide_id_fkey"
      columns: ["guide_id"]
isOneToOne: false
      referencedRelation: "published_guides"
      referencedColumns: ["id"]
    }
                  ]
                },"guides": {
                  Row: {
                    "created_at": string,"id": string,"kind": string | null,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: string | null,"position"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: string | null,"position"?: number
                  }
                  Relationships: [

                  ]
                },"inquiries": {
                  Row: {
                    "assigned_to": string | null,"channel": string,"contact_id": string | null,"created_at": string,"created_by": string | null,"deposit_received_at": string | null,"id": string,"landing_path": string,"language": string,"last_contact_at": string,"model_id": string | null,"note": string,"phone": string,"project_details": Json | null,"reference": string,"snapshot": NonNullable<Json>,"source": string,"status": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_to"?: string | null,"channel": string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deposit_received_at"?: string | null,"id"?: string,"landing_path": string,"language"?: string,"last_contact_at"?: string,"model_id"?: string | null,"note"?: string,"phone": string,"project_details"?: Json | null,"reference"?: string,"snapshot": NonNullable<Json>,"source": string,"status"?: string,"version"?: number
                  }
                  Update: {
                    "assigned_to"?: string | null,"channel"?: string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deposit_received_at"?: string | null,"id"?: string,"landing_path"?: string,"language"?: string,"last_contact_at"?: string,"model_id"?: string | null,"note"?: string,"phone"?: string,"project_details"?: Json | null,"reference"?: string,"snapshot"?: NonNullable<Json>,"source"?: string,"status"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiries_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "inquiries_contact_id_fkey"
      columns: ["contact_id"]
isOneToOne: false
      referencedRelation: "contacts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiries_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "models"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiries_model_id_fkey"
      columns: ["model_id"]
isOneToOne: false
      referencedRelation: "published_catalogue_display"
      referencedColumns: ["photo_model_id"]
    }
                  ]
                },"inquiry_events": {
                  Row: {
                    "actor_id": string | null,"id": number,"inquiry_id": string,"new_status": string,"occurred_at": string,"previous_status": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"id"?: never,"inquiry_id": string,"new_status": string,"occurred_at"?: string,"previous_status"?: string | null
                  }
                  Update: {
                    "actor_id"?: string | null,"id"?: never,"inquiry_id"?: string,"new_status"?: string,"occurred_at"?: string,"previous_status"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_events_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_quote_drafts": {
                  Row: {
                    "delivery_cents": number | null,"deposit_terms": Json | null,"detail": string,"finalized": boolean,"inquiry_id": string,"revision": number,"schedule": string,"table_cents": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "delivery_cents"?: number | null,"deposit_terms"?: Json | null,"detail": string,"finalized"?: boolean,"inquiry_id": string,"revision": number,"schedule": string,"table_cents"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "delivery_cents"?: number | null,"deposit_terms"?: Json | null,"detail"?: string,"finalized"?: boolean,"inquiry_id"?: string,"revision"?: number,"schedule"?: string,"table_cents"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_quote_drafts_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_quote_versions": {
                  Row: {
                    "agreed_config": Json | null,"balance_cents": number | null,"delivery_cents": number,"deposit_cents": number | null,"deposit_terms": Json | null,"detail": string,"finalized_at": string,"inquiry_id": string,"number": number,"paper": NonNullable<Json>,"schedule": string,"table_cents": number,"total_cents": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "agreed_config"?: Json | null,"balance_cents"?: number | null,"delivery_cents": number,"deposit_cents"?: number | null,"deposit_terms"?: Json | null,"detail": string,"finalized_at"?: string,"inquiry_id": string,"number": number,"paper": NonNullable<Json>,"schedule": string,"table_cents": number,"total_cents"?: number | null
                  }
                  Update: {
                    "agreed_config"?: Json | null,"balance_cents"?: number | null,"delivery_cents"?: number,"deposit_cents"?: number | null,"deposit_terms"?: Json | null,"detail"?: string,"finalized_at"?: string,"inquiry_id"?: string,"number"?: number,"paper"?: NonNullable<Json>,"schedule"?: string,"table_cents"?: number,"total_cents"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_quote_versions_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"inspiration_images": {
                  Row: {
                    "expires_at": string,"id": string,"inquiry_id": string | null,"owner_hash": string,"private_path": string,"state": string
                  }
                  ComputedFields: never
                  Insert: {
                    "expires_at"?: string,"id"?: string,"inquiry_id"?: string | null,"owner_hash": string,"private_path": string,"state"?: string
                  }
                  Update: {
                    "expires_at"?: string,"id"?: string,"inquiry_id"?: string | null,"owner_hash"?: string,"private_path"?: string,"state"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inspiration_images_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"models": {
                  Row: {
                    "category": string,"config": NonNullable<Json>,"created_at": string,"id": string,"name": string,"published_at": string | null,"slug": string,"status": string,"updated_at": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"config": NonNullable<Json>,"created_at"?: string,"id"?: string,"name": string,"published_at"?: string | null,"slug": string,"status": string,"updated_at"?: string,"version"?: number
                  }
                  Update: {
                    "category"?: string,"config"?: NonNullable<Json>,"created_at"?: string,"id"?: string,"name"?: string,"published_at"?: string | null,"slug"?: string,"status"?: string,"updated_at"?: string,"version"?: number
                  }
                  Relationships: [

                  ]
                },"notification_outbox": {
                  Row: {
                    "attempts": number,"created_at": string,"id": string,"inquiry_id": string,"lease_token": string | null,"lease_until": string | null,"next_attempt_at": string | null,"provider_id": string | null,"state": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"created_at"?: string,"id"?: string,"inquiry_id": string,"lease_token"?: string | null,"lease_until"?: string | null,"next_attempt_at"?: string | null,"provider_id"?: string | null,"state"?: string
                  }
                  Update: {
                    "attempts"?: number,"created_at"?: string,"id"?: string,"inquiry_id"?: string,"lease_token"?: string | null,"lease_until"?: string | null,"next_attempt_at"?: string | null,"provider_id"?: string | null,"state"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_outbox_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"order_content": {
                  Row: {
                    "payload": NonNullable<Json>,"slot": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "payload": NonNullable<Json>,"slot": string,"version"?: number
                  }
                  Update: {
                    "payload"?: NonNullable<Json>,"slot"?: string,"version"?: number
                  }
                  Relationships: [

                  ]
                },"orders": {
                  Row: {
                    "acceptance_id": string,"assigned_to": string | null,"balance_due_on": string | null,"created_at": string,"delivered_on": string | null,"delivery_on": string | null,"id": string,"inquiry_id": string,"production_due_on": string | null,"reference": string,"revision": number,"state": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acceptance_id": string,"assigned_to"?: string | null,"balance_due_on"?: string | null,"created_at"?: string,"delivered_on"?: string | null,"delivery_on"?: string | null,"id"?: string,"inquiry_id": string,"production_due_on"?: string | null,"reference"?: string,"revision"?: number,"state"?: string
                  }
                  Update: {
                    "acceptance_id"?: string,"assigned_to"?: string | null,"balance_due_on"?: string | null,"created_at"?: string,"delivered_on"?: string | null,"delivery_on"?: string | null,"id"?: string,"inquiry_id"?: string,"production_due_on"?: string | null,"reference"?: string,"revision"?: number,"state"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "atelier_acceptance_balances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "quote_acceptances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "orders_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "acceptance_id": string,"actor_name": string,"amount_cents": number,"created_at": string,"created_by": string,"fingerprint": string,"id": string,"method": string,"received_on": string,"reference": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acceptance_id": string,"actor_name": string,"amount_cents": number,"created_at"?: string,"created_by": string,"fingerprint": string,"id"?: string,"method": string,"received_on": string,"reference"?: string
                  }
                  Update: {
                    "acceptance_id"?: string,"actor_name"?: string,"amount_cents"?: number,"created_at"?: string,"created_by"?: string,"fingerprint"?: string,"id"?: string,"method"?: string,"received_on"?: string,"reference"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: false
      referencedRelation: "atelier_acceptance_balances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: false
      referencedRelation: "quote_acceptances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    }
                  ]
                },"quote_acceptances": {
                  Row: {
                    "accepted_on": string,"actor_name": string,"created_at": string,"created_by": string,"deposit_cents": number,"frozen_quote": NonNullable<Json>,"id": string,"inquiry_id": string,"project_snapshot": NonNullable<Json>,"quote_number": number,"total_cents": number
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_on": string,"actor_name": string,"created_at"?: string,"created_by": string,"deposit_cents": number,"frozen_quote": NonNullable<Json>,"id"?: string,"inquiry_id": string,"project_snapshot": NonNullable<Json>,"quote_number": number,"total_cents": number
                  }
                  Update: {
                    "accepted_on"?: string,"actor_name"?: string,"created_at"?: string,"created_by"?: string,"deposit_cents"?: number,"frozen_quote"?: NonNullable<Json>,"id"?: string,"inquiry_id"?: string,"project_snapshot"?: NonNullable<Json>,"quote_number"?: number,"total_cents"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "quote_acceptances_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "quote_acceptances_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quote_acceptances_inquiry_id_quote_number_fkey"
      columns: ["inquiry_id","quote_number"]
isOneToOne: false
      referencedRelation: "inquiry_quote_versions"
      referencedColumns: ["inquiry_id","number"]
    }
                  ]
                },"quote_dispatches": {
                  Row: {
                    "channel": string,"created_by": string,"created_by_name": string,"id": string,"inquiry_id": string,"quote_number": number,"recorded_at": string,"sent_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel"?: string,"created_by": string,"created_by_name": string,"id": string,"inquiry_id": string,"quote_number": number,"recorded_at"?: string,"sent_on": string
                  }
                  Update: {
                    "channel"?: string,"created_by"?: string,"created_by_name"?: string,"id"?: string,"inquiry_id"?: string,"quote_number"?: number,"recorded_at"?: string,"sent_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quote_dispatches_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "quote_dispatches_inquiry_id_quote_number_fkey"
      columns: ["inquiry_id","quote_number"]
isOneToOne: false
      referencedRelation: "inquiry_quote_versions"
      referencedColumns: ["inquiry_id","number"]
    }
                  ]
                },"site_settings": {
                  Row: {
                    "email": string,"id": number,"instagram": string | null,"pinterest": string | null,"version": number,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "email"?: string,"id"?: number,"instagram"?: string | null,"pinterest"?: string | null,"version"?: number,"whatsapp"?: string | null
                  }
                  Update: {
                    "email"?: string,"id"?: number,"instagram"?: string | null,"pinterest"?: string | null,"version"?: number,"whatsapp"?: string | null
                  }
                  Relationships: [

                  ]
                },"staff_invitations": {
                  Row: {
                    "accepted_at": string | null,"attempts": number,"created_at": string,"created_by": string,"display_name": string,"email": string,"expires_at": string,"id": string,"lease": string | null,"lease_until": string | null,"password_set_at": string | null,"sent_at": string | null,"state": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"attempts"?: number,"created_at"?: string,"created_by": string,"display_name": string,"email": string,"expires_at"?: string,"id": string,"lease"?: string | null,"lease_until"?: string | null,"password_set_at"?: string | null,"sent_at"?: string | null,"state": string,"user_id"?: string | null
                  }
                  Update: {
                    "accepted_at"?: string | null,"attempts"?: number,"created_at"?: string,"created_by"?: string,"display_name"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"lease"?: string | null,"lease_until"?: string | null,"password_set_at"?: string | null,"sent_at"?: string | null,"state"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_invitations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    }
                  ]
                },"staff_management_events": {
                  Row: {
                    "action": string,"actor_id": string | null,"id": string,"invitation_id": string | null,"occurred_at": string,"target_user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"id"?: string,"invitation_id"?: string | null,"occurred_at"?: string,"target_user_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"id"?: string,"invitation_id"?: string | null,"occurred_at"?: string,"target_user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_management_events_invitation_id_fkey"
      columns: ["invitation_id"]
isOneToOne: false
      referencedRelation: "staff_invitations"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "atelier_acceptance_balances": {
                  Row: {
                    "balance_cents": number | null,"id": string,"inquiry_id": string,"paid_cents": number | null,"total_cents": number
                  }
                  ComputedFields: never
                  Insert: {
                           "balance_cents"?: never,"id"?: string | null,"inquiry_id"?: string | null,"paid_cents"?: never,"total_cents"?: number | null
                         }
                        Update: {
                           "balance_cents"?: never,"id"?: string | null,"inquiry_id"?: string | null,"paid_cents"?: never,"total_cents"?: number | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "quote_acceptances_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"atelier_order_balances": {
                  Row: {
                    "acceptance_id": string,"assigned_to": string | null,"balance_cents": number | null,"balance_due_on": string | null,"created_at": string,"delivered_on": string | null,"delivery_on": string | null,"deposit_cents": number,"id": string,"inquiry_id": string,"inquiry_reference": string,"phone": string,"production_due_on": string | null,"project_details": Json | null,"quote_number": number,"reference": string,"revision": number,"state": string,"total_cents": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "orders_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "atelier_acceptance_balances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_acceptance_id_fkey"
      columns: ["acceptance_id"]
isOneToOne: true
      referencedRelation: "quote_acceptances"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "admin_members"
      referencedColumns: ["user_id"]
    },{
      foreignKeyName: "orders_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: true
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"published_catalogue_display": {
                  Row: {
                    "model_ids": (string)[] | null,"photo_model_id": string | null,"photo_path": string | null,"saved_at": string,"slot": string
                  }
                  ComputedFields: never
                  Relationships: [

                  ]
                },"published_guides": {
                  Row: {
                    "coffee": boolean | null,"content": Json | null,"dining": boolean | null,"home_slot": number | null,"id": string,"kind": string | null,"language": string,"position": number,"slug": string
                  }
                  ComputedFields: never
                  Relationships: [

                  ]
                },"published_order_content": {
                  Row: {
                    "payload": Json | null,"slot": string | null
                  }
                  ComputedFields: never
                  Relationships: [

                  ]
                }
          }
          Functions: {
            "accept_atelier_quote":
{ Args: { "p_accepted_on": string,"p_expected": number,"p_inquiry": string,"p_key": string,"p_number": number }; Returns: Json
                           },
"ack_object_purge":
{ Args: { "p_path": string }; Returns: undefined
                           },
"activity_report":
{ Args: { "p_after": string }; Returns: {
              "category": string,"deposits": number,"language": string,"model": string,"quotes": number,"requests": number,"source": string
            }[]
                           },
"advance_inquiry":
{ Args: { "p_id": string,"p_status": string,"p_version": number }; Returns: undefined
                           },
"atelier_staff":
{ Args: Record<PropertyKey, never>; Returns: {
              "display_name": string,"user_id": string
            }[]
                           },
"bz_catalogue_media_visibility":
{ Args: { "p_path": string }; Returns: Json
                           },
"bz_public_build_snapshot":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"can_manage_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"claim_alerts":
{ Args: { "p_batch": number }; Returns: {
              "attempt": number,"id": string,"lease": string,"reference": string
            }[]
                           },
"collect_prospect_purges":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"complete_follow_up":
{ Args: { "p_expected": number,"p_id": string }; Returns: number
                           },
"confirm_atelier_deposit":
{ Args: { "p_expected": number,"p_inquiry": string,"p_key": string,"p_receipt": Json }; Returns: Json
                           },
"create_whatsapp_case":
{ Args: { "p_details": Json,"p_distinct"?: boolean,"p_key": string,"p_phone": string }; Returns: string
                           },
"finish_staff_invitation":
{ Args: { "p_delivered": boolean,"p_id": string,"p_lease": string }; Returns: string
                           },
"finish_staff_onboarding":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"finish_staff_password":
{ Args: { "p_invitation": boolean,"p_user": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"old_story_photos":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"old_temporary_paths":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"plan_follow_up":
{ Args: { "p_assigned": string,"p_due_on": string,"p_inquiry": string,"p_key": string,"p_note"?: string }; Returns: string
                           },
"prune_request_quotas":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"record_atelier_payment":
{ Args: { "p_inquiry": string,"p_key": string,"p_receipt": Json }; Returns: Json
                           },
"record_contact":
{ Args: { "p_id": string,"p_version": number }; Returns: undefined
                           },
"record_quote_sent":
{ Args: { "p_inquiry": string,"p_key": string,"p_number": number,"p_sent_on": string }; Returns: string
                           },
"recoverable_staff":
{ Args: { "p_email": string }; Returns: string
                           },
"reserve_staff_invitation":
{ Args: { "p_email": string,"p_key": string,"p_name": string,"p_resend"?: boolean }; Returns: Json
                           },
"save_atelier_quote":
{ Args: { "p_delivery": number,"p_deposit": Json,"p_detail": string,"p_expected": number,"p_inquiry": string,"p_paper": Json,"p_schedule": string,"p_table": number }; Returns: {
              "finalized_number": number,"revision": number
            }[]
                           },
"save_client_story":
{ Args: { "p_story": Json }; Returns: number
                           },
"save_contacts":
{ Args: { "p_email": string,"p_instagram": string,"p_phone": string,"p_version": number }; Returns: undefined
                           } |
{ Args: { "p_email": string,"p_instagram": string,"p_phone": string,"p_pinterest": string,"p_version": number }; Returns: undefined
                           },
"save_inquiry_quote":
{ Args: { "p_delivery": number,"p_detail": string,"p_expected": number,"p_inquiry": string,"p_paper": Json,"p_schedule": string,"p_table": number }; Returns: {
              "finalized_number": number,"revision": number
            }[]
                           },
"save_inquiry_quote_legacy":
{ Args: { "p_delivery": number,"p_detail": string,"p_expected": number,"p_inquiry": string,"p_paper": Json,"p_schedule": string,"p_table": number }; Returns: {
              "finalized_number": number,"revision": number
            }[]
                           },
"save_model":
{ Args: { "p_model": Json }; Returns: string
                           },
"staff_link_state":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"submission_result":
{ Args: { "p_digest": string,"p_key": string }; Returns: string
                           },
"submit_inquiry":
{ Args: { "p_data": Json,"p_digest": string,"p_image": string,"p_key": string,"p_owner": string }; Returns: string
                           },
"submit_inquiry_legacy":
{ Args: { "p_data": Json,"p_digest": string,"p_image": string,"p_key": string,"p_owner": string }; Returns: string
                           },
"take_quota":
{ Args: { "p_bucket": string,"p_limit": number,"p_seconds": number }; Returns: boolean
                           },
"take_request_quota":
{ Args: { "p_bucket": string,"p_limit": number,"p_seconds": number }; Returns: number
                           },
"unused_story_photo":
{ Args: { "object_name": string }; Returns: boolean
                           },
"update_atelier_case":
{ Args: { "p_details": Json,"p_expected": number,"p_inquiry": string,"p_key": string }; Returns: Json
                           },
"update_atelier_order":
{ Args: { "p_assigned": string,"p_dates": Json,"p_expected": number,"p_key": string,"p_order": string,"p_state": string }; Returns: Json
                           },
"worker_can_remove":
{ Args: { "b": string,"p": string }; Returns: boolean
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {

          }
        }
} as const
