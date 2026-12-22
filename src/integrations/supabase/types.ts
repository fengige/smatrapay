export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      address_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          property_id: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          property_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "address_audit_logs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      assignment_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          assignment_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          new_unit_id: string | null
          old_unit_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          assignment_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          new_unit_id?: string | null
          old_unit_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          assignment_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          new_unit_id?: string | null
          old_unit_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      bank_notifications: {
        Row: {
          attempts: number
          auto_retry_count: number
          bank: string
          bank_reference: string | null
          bill_ref_number: string | null
          business_short_code: string | null
          created_at: string
          error_code: string | null
          error_message: string | null
          ft_ref: string | null
          id: string
          last_retry_by: string | null
          meter_corrections: NonNullable<Json>
          meter_id: string | null
          meter_number: string | null
          mobile: string | null
          narrative: string | null
          next_retry_at: string | null
          payer_name: string | null
          payment_status: string | null
          processed_at: string | null
          sms_status: string | null
          status: string
          token_id: string | null
          trans_amount: number | null
          trans_id: string
          trans_time: string | null
          trans_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          auto_retry_count?: number
          bank?: string
          bank_reference?: string | null
          bill_ref_number?: string | null
          business_short_code?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          ft_ref?: string | null
          id?: string
          last_retry_by?: string | null
          meter_corrections?: NonNullable<Json>
          meter_id?: string | null
          meter_number?: string | null
          mobile?: string | null
          narrative?: string | null
          next_retry_at?: string | null
          payer_name?: string | null
          payment_status?: string | null
          processed_at?: string | null
          sms_status?: string | null
          status?: string
          token_id?: string | null
          trans_amount?: number | null
          trans_id: string
          trans_time?: string | null
          trans_type?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          auto_retry_count?: number
          bank?: string
          bank_reference?: string | null
          bill_ref_number?: string | null
          business_short_code?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          ft_ref?: string | null
          id?: string
          last_retry_by?: string | null
          meter_corrections?: NonNullable<Json>
          meter_id?: string | null
          meter_number?: string | null
          mobile?: string | null
          narrative?: string | null
          next_retry_at?: string | null
          payer_name?: string | null
          payment_status?: string | null
          processed_at?: string | null
          sms_status?: string | null
          status?: string
          token_id?: string | null
          trans_amount?: number | null
          trans_id?: string
          trans_time?: string | null
          trans_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_notifications_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_notifications_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "meter_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_payment_verifications: {
        Row: {
          bank: string
          consumed_at: string | null
          consumed_by: string | null
          created_at: string
          existing_token: boolean
          expires_at: string | null
          id: string
          no_token_confirmed: boolean
          notes: string | null
          notification_id: string
          outcome: string
          payment_amount: number
          payment_meter_number: string | null
          payment_status: string
          statement_amount: number
          statement_date: string
          statement_reference: string
          trans_id: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          bank: string
          consumed_at?: string | null
          consumed_by?: string | null
          created_at?: string
          existing_token?: boolean
          expires_at?: string | null
          id?: string
          no_token_confirmed?: boolean
          notes?: string | null
          notification_id: string
          outcome: string
          payment_amount: number
          payment_meter_number?: string | null
          payment_status: string
          statement_amount: number
          statement_date: string
          statement_reference: string
          trans_id: string
          verified_by: string
        }
        Update: {
          bank?: string
          consumed_at?: string | null
          consumed_by?: string | null
          created_at?: string
          existing_token?: boolean
          expires_at?: string | null
          id?: string
          no_token_confirmed?: boolean
          notes?: string | null
          notification_id?: string
          outcome?: string
          payment_amount?: number
          payment_meter_number?: string | null
          payment_status?: string
          statement_amount?: number
          statement_date?: string
          statement_reference?: string
          trans_id?: string
          verified_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_payment_verifications_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "bank_notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          conversation_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          message_id: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          conversation_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          message_id?: string | null
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          conversation_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          message_id?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      chat_blocks: {
        Row: {
          blocked_user_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_user_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          blocked_user_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          conversation_type: string
          created_at: string
          created_by: string
          description: string | null
          group_photo: string | null
          id: string
          is_archived: boolean
          last_message_at: string
          private_key: string | null
          property_id: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conversation_type: string
          created_at?: string
          created_by: string
          description?: string | null
          group_photo?: string | null
          id?: string
          is_archived?: boolean
          last_message_at?: string
          private_key?: string | null
          property_id?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          conversation_type?: string
          created_at?: string
          created_by?: string
          description?: string | null
          group_photo?: string | null
          id?: string
          is_archived?: boolean
          last_message_at?: string
          private_key?: string | null
          property_id?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      chat_message_receipts: {
        Row: {
          delivered_at: string | null
          message_id: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string | null
          message_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          delivered_at?: string | null
          message_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_message_receipts_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          attachment_type: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          forwarded_from_message_id: string | null
          id: string
          is_deleted: boolean
          is_edited: boolean
          message: string | null
          message_type: string
          reply_to_message_id: string | null
          sender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          forwarded_from_message_id?: string | null
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message?: string | null
          message_type?: string
          reply_to_message_id?: string | null
          sender_id: string
          updated_at?: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          forwarded_from_message_id?: string | null
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message?: string | null
          message_type?: string
          reply_to_message_id?: string | null
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_forwarded_from_message_id_fkey"
            columns: ["forwarded_from_message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_reply_to_message_id_fkey"
            columns: ["reply_to_message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_participants: {
        Row: {
          cleared_at: string | null
          conversation_id: string
          id: string
          is_active: boolean
          is_archived: boolean
          is_muted: boolean
          is_pinned: boolean
          joined_at: string
          last_read_at: string
          manual_unread: boolean
          role: string
          user_id: string
          viewing_until: string | null
        }
        ComputedFields: never
        Insert: {
          cleared_at?: string | null
          conversation_id: string
          id?: string
          is_active?: boolean
          is_archived?: boolean
          is_muted?: boolean
          is_pinned?: boolean
          joined_at?: string
          last_read_at?: string
          manual_unread?: boolean
          role?: string
          user_id: string
          viewing_until?: string | null
        }
        Update: {
          cleared_at?: string | null
          conversation_id?: string
          id?: string
          is_active?: boolean
          is_archived?: boolean
          is_muted?: boolean
          is_pinned?: boolean
          joined_at?: string
          last_read_at?: string
          manual_unread?: boolean
          role?: string
          user_id?: string
          viewing_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_reports: {
        Row: {
          created_at: string
          id: string
          message_id: string
          reason: string
          reported_by: string
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          reason: string
          reported_by: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          reason?: string
          reported_by?: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_suspensions: {
        Row: {
          created_at: string
          reason: string
          suspended_by: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason: string
          suspended_by: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          suspended_by?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_user_settings: {
        Row: {
          browser_enabled: boolean
          email_delay_minutes: number
          email_enabled: boolean
          last_seen_at: string | null
          notifications_enabled: boolean
          quiet_end: string | null
          quiet_start: string | null
          sound_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser_enabled?: boolean
          email_delay_minutes?: number
          email_enabled?: boolean
          last_seen_at?: string | null
          notifications_enabled?: boolean
          quiet_end?: string | null
          quiet_start?: string | null
          sound_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          browser_enabled?: boolean
          email_delay_minutes?: number
          email_enabled?: boolean
          last_seen_at?: string | null
          notifications_enabled?: boolean
          quiet_end?: string | null
          quiet_start?: string | null
          sound_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cron_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      installation_attachments: {
        Row: {
          assignment_id: string | null
          created_at: string
          id: string
          kind: string
          meter_id: string
          storage_path: string
          uploaded_by: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          meter_id: string
          storage_path: string
          uploaded_by?: string | null
          vendor_id: string
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          meter_id?: string
          storage_path?: string
          uploaded_by?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "installation_attachments_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "meter_installation_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installation_attachments_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      installation_team_members: {
        Row: {
          created_at: string
          id: string
          name: string
          phone: string | null
          role: string
          status: string
          team_id: string
          updated_at: string
          user_id: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          phone?: string | null
          role?: string
          status?: string
          team_id: string
          updated_at?: string
          user_id?: string | null
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
          role?: string
          status?: string
          team_id?: string
          updated_at?: string
          user_id?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "installation_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "installation_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installation_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      installation_teams: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          leader_name: string | null
          name: string
          phone: string | null
          status: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          leader_name?: string | null
          name: string
          phone?: string | null
          status?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          leader_name?: string | null
          name?: string
          phone?: string | null
          status?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      meter_activation_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          meter_id: string
          new_status: string | null
          notes: string | null
          previous_status: string | null
          reason: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          meter_id: string
          new_status?: string | null
          notes?: string | null
          previous_status?: string | null
          reason?: string | null
          vendor_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          meter_id?: string
          new_status?: string | null
          notes?: string | null
          previous_status?: string | null
          reason?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_activation_history_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          meter_id: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          meter_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          meter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_audit_logs_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_installation_assignments: {
        Row: {
          assigned_by: string | null
          assignment_number: string
          completed_at: string | null
          completion_notes: string | null
          completion_reading: number | null
          created_at: string
          id: string
          installer_name: string | null
          location: string | null
          meter_id: string
          notes: string | null
          resident_id: string | null
          scheduled_date: string | null
          scheduled_time: string | null
          status: Database["public"]["Enums"]["installation_assignment_status"]
          team_id: string | null
          updated_at: string
          vendor_id: string
          zone_id: number | null
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          assignment_number?: string
          completed_at?: string | null
          completion_notes?: string | null
          completion_reading?: number | null
          created_at?: string
          id?: string
          installer_name?: string | null
          location?: string | null
          meter_id: string
          notes?: string | null
          resident_id?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: Database["public"]["Enums"]["installation_assignment_status"]
          team_id?: string | null
          updated_at?: string
          vendor_id: string
          zone_id?: number | null
        }
        Update: {
          assigned_by?: string | null
          assignment_number?: string
          completed_at?: string | null
          completion_notes?: string | null
          completion_reading?: number | null
          created_at?: string
          id?: string
          installer_name?: string | null
          location?: string | null
          meter_id?: string
          notes?: string | null
          resident_id?: string | null
          scheduled_date?: string | null
          scheduled_time?: string | null
          status?: Database["public"]["Enums"]["installation_assignment_status"]
          team_id?: string | null
          updated_at?: string
          vendor_id?: string
          zone_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "meter_installation_assignments_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_installation_assignments_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "installation_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_installation_assignments_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["zone_id"]
          },
        ]
      }
      meter_price_change_requests: {
        Row: {
          created_at: string
          current_price: number
          id: string
          meter_id: string
          mode: string
          note: string | null
          requested_by: string | null
          requested_price: number
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          value: number
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_price: number
          id?: string
          meter_id: string
          mode: string
          note?: string | null
          requested_by?: string | null
          requested_price: number
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          value: number
          vendor_id: string
        }
        Update: {
          created_at?: string
          current_price?: number
          id?: string
          meter_id?: string
          mode?: string
          note?: string | null
          requested_by?: string | null
          requested_price?: number
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          value?: number
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_price_change_requests_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_reading_attachments: {
        Row: {
          created_at: string
          id: string
          meter_id: string
          reading_id: string
          storage_path: string
          uploaded_by: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meter_id: string
          reading_id: string
          storage_path: string
          uploaded_by?: string | null
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          meter_id?: string
          reading_id?: string
          storage_path?: string
          uploaded_by?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_reading_attachments_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_reading_attachments_reading_id_fkey"
            columns: ["reading_id"]
            isOneToOne: false
            referencedRelation: "meter_readings"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_readings: {
        Row: {
          consumption: number | null
          created_at: string
          id: string
          meter_id: string
          notes: string | null
          previous_reading: number | null
          reading: number
          reading_date: string
          reading_type: string
          recorded_by: string | null
          resident_id: string | null
          status: string
          unit: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          consumption?: number | null
          created_at?: string
          id?: string
          meter_id: string
          notes?: string | null
          previous_reading?: number | null
          reading: number
          reading_date?: string
          reading_type?: string
          recorded_by?: string | null
          resident_id?: string | null
          status?: string
          unit?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          consumption?: number | null
          created_at?: string
          id?: string
          meter_id?: string
          notes?: string | null
          previous_reading?: number | null
          reading?: number
          reading_date?: string
          reading_type?: string
          recorded_by?: string | null
          resident_id?: string | null
          status?: string
          unit?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_readings_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_supplier_api_settings: {
        Row: {
          api_company_name: string | null
          api_login: string | null
          api_maintenance_clear_credit: string | null
          api_maintenance_clear_tamper: string | null
          api_maintenance_set_overdraft_limit: string | null
          api_password: string | null
          api_pos_purchase: string | null
          api_user_name: string | null
          created_at: string
          id: string
          meter_supplier_id: string
          updated_at: string
          vending_software_id: string | null
        }
        ComputedFields: never
        Insert: {
          api_company_name?: string | null
          api_login?: string | null
          api_maintenance_clear_credit?: string | null
          api_maintenance_clear_tamper?: string | null
          api_maintenance_set_overdraft_limit?: string | null
          api_password?: string | null
          api_pos_purchase?: string | null
          api_user_name?: string | null
          created_at?: string
          id?: string
          meter_supplier_id: string
          updated_at?: string
          vending_software_id?: string | null
        }
        Update: {
          api_company_name?: string | null
          api_login?: string | null
          api_maintenance_clear_credit?: string | null
          api_maintenance_clear_tamper?: string | null
          api_maintenance_set_overdraft_limit?: string | null
          api_password?: string | null
          api_pos_purchase?: string | null
          api_user_name?: string | null
          created_at?: string
          id?: string
          meter_supplier_id?: string
          updated_at?: string
          vending_software_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meter_supplier_api_settings_meter_supplier_id_fkey"
            columns: ["meter_supplier_id"]
            isOneToOne: false
            referencedRelation: "meter_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_supplier_api_settings_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: false
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      meter_supplier_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          supplier_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meter_supplier_audit_logs_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "meter_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_suppliers: {
        Row: {
          company_name: string
          contact_name: string | null
          created_at: string
          email: string | null
          id: string
          license_number: string | null
          logo_url: string | null
          phone_number: string | null
          status: Database["public"]["Enums"]["supplier_status"]
          updated_at: string
          utility_type: Database["public"]["Enums"]["meter_utility_type"]
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          company_name: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          license_number?: string | null
          logo_url?: string | null
          phone_number?: string | null
          status?: Database["public"]["Enums"]["supplier_status"]
          updated_at?: string
          utility_type: Database["public"]["Enums"]["meter_utility_type"]
          website_url?: string | null
        }
        Update: {
          company_name?: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          license_number?: string | null
          logo_url?: string | null
          phone_number?: string | null
          status?: Database["public"]["Enums"]["supplier_status"]
          updated_at?: string
          utility_type?: Database["public"]["Enums"]["meter_utility_type"]
          website_url?: string | null
        }
        Relationships: []
      }
      meter_tokens: {
        Row: {
          action: Database["public"]["Enums"]["meter_token_action"]
          amount: number
          applied_price_per_unit: number | null
          commission_amount: number | null
          commission_owner_id: string | null
          commission_owner_name: string | null
          commission_owner_type: string | null
          commission_payer: string
          commission_percentage: number | null
          commission_terms_id: string | null
          created_at: string
          customer_phone: string | null
          expires_at: string
          id: string
          idempotency_key: string | null
          issued_by: string | null
          meter_id: string
          net_amount: number | null
          provider: string | null
          provider_metadata: Json | null
          provider_reference: string | null
          provider_state: string
          reference: string | null
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          sms_requested: boolean
          status: Database["public"]["Enums"]["meter_token_status"]
          supplier_id: string | null
          token: string
          units: number
          updated_at: string
          vat_on_commission_amount: number | null
          vat_on_commission_percentage: number | null
          vending_software_id: string | null
        }
        ComputedFields: never
        Insert: {
          action?: Database["public"]["Enums"]["meter_token_action"]
          amount?: number
          applied_price_per_unit?: number | null
          commission_amount?: number | null
          commission_owner_id?: string | null
          commission_owner_name?: string | null
          commission_owner_type?: string | null
          commission_payer?: string
          commission_percentage?: number | null
          commission_terms_id?: string | null
          created_at?: string
          customer_phone?: string | null
          expires_at?: string
          id?: string
          idempotency_key?: string | null
          issued_by?: string | null
          meter_id: string
          net_amount?: number | null
          provider?: string | null
          provider_metadata?: Json | null
          provider_reference?: string | null
          provider_state?: string
          reference?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          sms_requested?: boolean
          status?: Database["public"]["Enums"]["meter_token_status"]
          supplier_id?: string | null
          token: string
          units?: number
          updated_at?: string
          vat_on_commission_amount?: number | null
          vat_on_commission_percentage?: number | null
          vending_software_id?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["meter_token_action"]
          amount?: number
          applied_price_per_unit?: number | null
          commission_amount?: number | null
          commission_owner_id?: string | null
          commission_owner_name?: string | null
          commission_owner_type?: string | null
          commission_payer?: string
          commission_percentage?: number | null
          commission_terms_id?: string | null
          created_at?: string
          customer_phone?: string | null
          expires_at?: string
          id?: string
          idempotency_key?: string | null
          issued_by?: string | null
          meter_id?: string
          net_amount?: number | null
          provider?: string | null
          provider_metadata?: Json | null
          provider_reference?: string | null
          provider_state?: string
          reference?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          sms_requested?: boolean
          status?: Database["public"]["Enums"]["meter_token_status"]
          supplier_id?: string | null
          token?: string
          units?: number
          updated_at?: string
          vat_on_commission_amount?: number | null
          vat_on_commission_percentage?: number | null
          vending_software_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meter_tokens_commission_terms_id_fkey"
            columns: ["commission_terms_id"]
            isOneToOne: false
            referencedRelation: "vending_commission_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_tokens_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_tokens_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "meter_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meter_tokens_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: false
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      meters: {
        Row: {
          agent_id: string | null
          commission_percentage: number | null
          created_at: string
          ea: number | null
          id: string
          initial_reading: number
          installation_date: string | null
          installation_location: string | null
          installation_notes: string | null
          installation_status: Database["public"]["Enums"]["meter_installation_status"]
          installer: string | null
          ken: number | null
          krn: number | null
          landlord_id: string | null
          meter_number: string
          price_per_unit: number
          serial_number: string
          sgc: number | null
          status: string
          supplier_id: string | null
          ti: number | null
          type: string
          unit_id: string | null
          updated_at: string
          vat_on_commission_percentage: number | null
          vending_software_id: string | null
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          commission_percentage?: number | null
          created_at?: string
          ea?: number | null
          id?: string
          initial_reading?: number
          installation_date?: string | null
          installation_location?: string | null
          installation_notes?: string | null
          installation_status?: Database["public"]["Enums"]["meter_installation_status"]
          installer?: string | null
          ken?: number | null
          krn?: number | null
          landlord_id?: string | null
          meter_number: string
          price_per_unit?: number
          serial_number: string
          sgc?: number | null
          status?: string
          supplier_id?: string | null
          ti?: number | null
          type: string
          unit_id?: string | null
          updated_at?: string
          vat_on_commission_percentage?: number | null
          vending_software_id?: string | null
          vendor_id?: string | null
        }
        Update: {
          agent_id?: string | null
          commission_percentage?: number | null
          created_at?: string
          ea?: number | null
          id?: string
          initial_reading?: number
          installation_date?: string | null
          installation_location?: string | null
          installation_notes?: string | null
          installation_status?: Database["public"]["Enums"]["meter_installation_status"]
          installer?: string | null
          ken?: number | null
          krn?: number | null
          landlord_id?: string | null
          meter_number?: string
          price_per_unit?: number
          serial_number?: string
          sgc?: number | null
          status?: string
          supplier_id?: string | null
          ti?: number | null
          type?: string
          unit_id?: string | null
          updated_at?: string
          vat_on_commission_percentage?: number | null
          vending_software_id?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meters_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meters_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meters_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "meter_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meters_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meters_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: false
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      mpesa_transactions: {
        Row: {
          account_reference: string | null
          amount: number | null
          callback_payload: Json | null
          checkout_request_id: string | null
          created_at: string
          environment: string
          flow: string
          id: string
          merchant_request_id: string | null
          mpesa_receipt_number: string | null
          payment_id: string | null
          payment_method_id: string | null
          phone_number: string | null
          result_code: string | null
          result_desc: string | null
          status: string
          transaction_date: string | null
          transaction_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_reference?: string | null
          amount?: number | null
          callback_payload?: Json | null
          checkout_request_id?: string | null
          created_at?: string
          environment?: string
          flow?: string
          id?: string
          merchant_request_id?: string | null
          mpesa_receipt_number?: string | null
          payment_id?: string | null
          payment_method_id?: string | null
          phone_number?: string | null
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_date?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          account_reference?: string | null
          amount?: number | null
          callback_payload?: Json | null
          checkout_request_id?: string | null
          created_at?: string
          environment?: string
          flow?: string
          id?: string
          merchant_request_id?: string | null
          mpesa_receipt_number?: string | null
          payment_id?: string | null
          payment_method_id?: string | null
          phone_number?: string | null
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_date?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mpesa_transactions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mpesa_transactions_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mpesa_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ncba_notifications: {
        Row: {
          attempts: number
          auto_retry_count: number
          bank: string
          bank_reference: string | null
          bill_ref_number: string | null
          business_short_code: string | null
          created_at: string
          error_code: string | null
          error_message: string | null
          ft_ref: string | null
          id: string
          last_retry_by: string | null
          meter_id: string | null
          meter_number: string | null
          mobile: string | null
          narrative: string | null
          next_retry_at: string | null
          payer_name: string | null
          payment_status: string | null
          processed_at: string | null
          sms_status: string | null
          status: string
          token_id: string | null
          trans_amount: number | null
          trans_id: string
          trans_time: string | null
          trans_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          auto_retry_count?: number
          bank?: string
          bank_reference?: string | null
          bill_ref_number?: string | null
          business_short_code?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          ft_ref?: string | null
          id?: string
          last_retry_by?: string | null
          meter_id?: string | null
          meter_number?: string | null
          mobile?: string | null
          narrative?: string | null
          next_retry_at?: string | null
          payer_name?: string | null
          payment_status?: string | null
          processed_at?: string | null
          sms_status?: string | null
          status?: string
          token_id?: string | null
          trans_amount?: number | null
          trans_id: string
          trans_time?: string | null
          trans_type?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          auto_retry_count?: number
          bank?: string
          bank_reference?: string | null
          bill_ref_number?: string | null
          business_short_code?: string | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          ft_ref?: string | null
          id?: string
          last_retry_by?: string | null
          meter_id?: string | null
          meter_number?: string | null
          mobile?: string | null
          narrative?: string | null
          next_retry_at?: string | null
          payer_name?: string | null
          payment_status?: string | null
          processed_at?: string | null
          sms_status?: string | null
          status?: string
          token_id?: string | null
          trans_amount?: number | null
          trans_id?: string
          trans_time?: string | null
          trans_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ncba_notifications_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ncba_notifications_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "meter_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string | null
          metadata: NonNullable<Json>
          read_at: string | null
          resource_id: string | null
          resource_type: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          read_at?: string | null
          resource_id?: string | null
          resource_type?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          read_at?: string | null
          resource_id?: string | null
          resource_type?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_commission_liabilities: {
        Row: {
          basis_amount: number
          commission_amount: number
          created_at: string
          owner_id: string
          owner_type: string
          token_id: string
          vat_on_commission_amount: number
        }
        ComputedFields: never
        Insert: {
          basis_amount: number
          commission_amount: number
          created_at?: string
          owner_id: string
          owner_type: string
          token_id: string
          vat_on_commission_amount: number
        }
        Update: {
          basis_amount?: number
          commission_amount?: number
          created_at?: string
          owner_id?: string
          owner_type?: string
          token_id?: string
          vat_on_commission_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_commission_liabilities_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: true
            referencedRelation: "meter_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_commission_settings: {
        Row: {
          commission_payer: string
          commission_percentage: number
          owner_id: string
          owner_type: string | null
          property_scope: string
          updated_at: string
          updated_by: string | null
          vat_on_commission_percentage: number
        }
        ComputedFields: never
        Insert: {
          commission_payer: string
          commission_percentage: number
          owner_id: string
          owner_type?: string | null
          property_scope?: string
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage: number
        }
        Update: {
          commission_payer?: string
          commission_percentage?: number
          owner_id?: string
          owner_type?: string | null
          property_scope?: string
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_commission_settings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_commission_settings_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_configuration: NonNullable<Json>
          owner_id: string
          previous_configuration: Json | null
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_configuration: NonNullable<Json>
          owner_id: string
          previous_configuration?: Json | null
          property_id?: string | null
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_configuration?: NonNullable<Json>
          owner_id?: string
          previous_configuration?: Json | null
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_commission_settings_history_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_property_commission_settings: {
        Row: {
          commission_payer: string
          commission_percentage: number
          owner_id: string
          owner_type: string | null
          property_id: string
          property_scope: string
          updated_at: string
          updated_by: string | null
          vat_on_commission_percentage: number
        }
        ComputedFields: never
        Insert: {
          commission_payer: string
          commission_percentage: number
          owner_id: string
          owner_type?: string | null
          property_id: string
          property_scope?: string
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage: number
        }
        Update: {
          commission_payer?: string
          commission_percentage?: number
          owner_id?: string
          owner_type?: string | null
          property_id?: string
          property_scope?: string
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_property_commission_settings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_property_commission_settings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      payg_applications: {
        Row: {
          created_at: string
          delivery_address: string
          full_name: string
          id: string
          notes: string
          phone: string
          product_id: string
          product_name: string
          resident_id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          terms: NonNullable<Json>
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_address: string
          full_name: string
          id?: string
          notes?: string
          phone: string
          product_id: string
          product_name: string
          resident_id: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          terms: NonNullable<Json>
          vendor_id: string
        }
        Update: {
          created_at?: string
          delivery_address?: string
          full_name?: string
          id?: string
          notes?: string
          phone?: string
          product_id?: string
          product_name?: string
          resident_id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          terms?: NonNullable<Json>
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payg_applications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "payg_products"
            referencedColumns: ["id"]
          },
        ]
      }
      payg_payment_attempts: {
        Row: {
          amount_cents: number
          callback_hash: string
          checkout_request_id: string | null
          config_id: string
          confirmed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          merchant_request_id: string | null
          mpesa_transaction_id: string | null
          phone: string
          plan_id: string
          receipt: string | null
          request_id: string
          resident_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          callback_hash: string
          checkout_request_id?: string | null
          config_id: string
          confirmed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          merchant_request_id?: string | null
          mpesa_transaction_id?: string | null
          phone: string
          plan_id: string
          receipt?: string | null
          request_id: string
          resident_id: string
          status?: string
        }
        Update: {
          amount_cents?: number
          callback_hash?: string
          checkout_request_id?: string | null
          config_id?: string
          confirmed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          merchant_request_id?: string | null
          mpesa_transaction_id?: string | null
          phone?: string
          plan_id?: string
          receipt?: string | null
          request_id?: string
          resident_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payg_payment_attempts_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "payment_method_configurations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_payment_attempts_mpesa_transaction_id_fkey"
            columns: ["mpesa_transaction_id"]
            isOneToOne: false
            referencedRelation: "mpesa_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_payment_attempts_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "payg_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_payment_attempts_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payg_plans: {
        Row: {
          application_id: string | null
          created_at: string
          down_payment_cents: number
          frequency: string
          id: string
          instalment_cents: number
          instalment_count: number
          product_id: string
          product_name: string
          resident_id: string
          total_cents: number
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          down_payment_cents: number
          frequency: string
          id?: string
          instalment_cents: number
          instalment_count: number
          product_id: string
          product_name: string
          resident_id: string
          total_cents: number
          vendor_id: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          down_payment_cents?: number
          frequency?: string
          id?: string
          instalment_cents?: number
          instalment_count?: number
          product_id?: string
          product_name?: string
          resident_id?: string
          total_cents?: number
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payg_plans_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "payg_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "payg_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_plans_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payg_plans_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payg_products: {
        Row: {
          approval_status: string
          created_at: string
          deleted_at: string | null
          description: string | null
          down_payment: number | null
          id: string
          image_path: string | null
          instalment_amount: number | null
          instalment_count: number | null
          instalment_frequency: string | null
          is_active: boolean
          name: string
          price: number | null
          review_note: string | null
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          down_payment?: number | null
          id?: string
          image_path?: string | null
          instalment_amount?: number | null
          instalment_count?: number | null
          instalment_frequency?: string | null
          is_active?: boolean
          name: string
          price?: number | null
          review_note?: string | null
          updated_at?: string
          vendor_id: string
        }
        Update: {
          approval_status?: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          down_payment?: number | null
          id?: string
          image_path?: string | null
          instalment_amount?: number | null
          instalment_count?: number | null
          instalment_frequency?: string | null
          is_active?: boolean
          name?: string
          price?: number | null
          review_note?: string | null
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      payg_review_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          entity_id: string
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          entity_id: string
          id?: string
          note?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          entity_id?: string
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      payg_service_summaries: {
        Row: {
          summary_text: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          summary_text: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          summary_text?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      payment_account_ncba_settings: {
        Row: {
          account_id: string
          business_shortcode: string
          created_at: string
          endpoint: string
          hash: string | null
          owner_id: string
          password: string
          till_number: string | null
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          business_shortcode: string
          created_at?: string
          endpoint: string
          hash?: string | null
          owner_id: string
          password: string
          till_number?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          account_id?: string
          business_shortcode?: string
          created_at?: string
          endpoint?: string
          hash?: string | null
          owner_id?: string
          password?: string
          till_number?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_account_ncba_settings_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "payment_method_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_account_sidian_settings: {
        Row: {
          account_id: string
          business_shortcode: string
          created_at: string
          endpoint: string
          owner_id: string
          password: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          business_shortcode: string
          created_at?: string
          endpoint: string
          owner_id: string
          password: string
          updated_at?: string
          username: string
        }
        Update: {
          account_id?: string
          business_shortcode?: string
          created_at?: string
          endpoint?: string
          owner_id?: string
          password?: string
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_account_sidian_settings_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "payment_method_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_method_accounts: {
        Row: {
          account_name: string | null
          account_number: string
          agent_id: string | null
          bank_name: string | null
          branch: string | null
          created_at: string
          created_by: string | null
          details: string | null
          id: string
          is_active: boolean
          is_default: boolean
          landlord_id: string | null
          paybill_number: string | null
          payment_method_id: string
          updated_at: string
          updated_by: string | null
          user_id: string
          user_type: string
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          account_number: string
          agent_id?: string | null
          bank_name?: string | null
          branch?: string | null
          created_at?: string
          created_by?: string | null
          details?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          landlord_id?: string | null
          paybill_number?: string | null
          payment_method_id: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
          user_type: string
          vendor_id?: string | null
        }
        Update: {
          account_name?: string | null
          account_number?: string
          agent_id?: string | null
          bank_name?: string | null
          branch?: string | null
          created_at?: string
          created_by?: string | null
          details?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          landlord_id?: string | null
          paybill_number?: string | null
          payment_method_id?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
          user_type?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_method_accounts_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_method_accounts_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_method_accounts_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_method_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_method_accounts_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_method_configurations: {
        Row: {
          account_reference: string | null
          b2c_enabled: boolean
          b2c_initiator_name: string | null
          b2c_occasion: string | null
          b2c_remarks: string | null
          b2c_security_credential: string | null
          b2c_short_code: string | null
          business_short_code: string | null
          c2b_enabled: boolean
          c2b_response_type: string
          c2b_short_code: string | null
          consumer_key: string | null
          consumer_secret: string | null
          country: string
          created_at: string
          currency: string
          enabled: boolean
          environment: string
          id: string
          owner_id: string | null
          passkey: string | null
          payment_method_id: string
          stk_enabled: boolean
          transaction_desc: string | null
          transaction_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_reference?: string | null
          b2c_enabled?: boolean
          b2c_initiator_name?: string | null
          b2c_occasion?: string | null
          b2c_remarks?: string | null
          b2c_security_credential?: string | null
          b2c_short_code?: string | null
          business_short_code?: string | null
          c2b_enabled?: boolean
          c2b_response_type?: string
          c2b_short_code?: string | null
          consumer_key?: string | null
          consumer_secret?: string | null
          country?: string
          created_at?: string
          currency?: string
          enabled?: boolean
          environment?: string
          id?: string
          owner_id?: string | null
          passkey?: string | null
          payment_method_id: string
          stk_enabled?: boolean
          transaction_desc?: string | null
          transaction_type?: string
          updated_at?: string
        }
        Update: {
          account_reference?: string | null
          b2c_enabled?: boolean
          b2c_initiator_name?: string | null
          b2c_occasion?: string | null
          b2c_remarks?: string | null
          b2c_security_credential?: string | null
          b2c_short_code?: string | null
          business_short_code?: string | null
          c2b_enabled?: boolean
          c2b_response_type?: string
          c2b_short_code?: string | null
          consumer_key?: string | null
          consumer_secret?: string | null
          country?: string
          created_at?: string
          currency?: string
          enabled?: boolean
          environment?: string
          id?: string
          owner_id?: string | null
          passkey?: string | null
          payment_method_id?: string
          stk_enabled?: boolean
          transaction_desc?: string | null
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_method_configurations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_method_configurations_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          code: string
          created_at: string
          description: string | null
          environment: string
          id: string
          is_active: boolean
          is_configured: boolean
          logo_url: string | null
          name: string
          payment_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          environment?: string
          id?: string
          is_active?: boolean
          is_configured?: boolean
          logo_url?: string | null
          name: string
          payment_type?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          environment?: string
          id?: string
          is_active?: boolean
          is_configured?: boolean
          logo_url?: string | null
          name?: string
          payment_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          id: string
          paid_at: string | null
          payee_id: string
          payee_type: string
          payment_account_id: string | null
          payment_method_id: string | null
          reference: string | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          paid_at?: string | null
          payee_id: string
          payee_type: string
          payment_account_id?: string | null
          payment_method_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          paid_at?: string | null
          payee_id?: string
          payee_type?: string
          payment_account_id?: string | null
          payment_method_id?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_payee_id_fkey"
            columns: ["payee_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "payment_method_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_settings: {
        Row: {
          commission_payer: string
          commission_percentage: number
          id: boolean
          updated_at: string
          updated_by: string | null
          vat_on_commission_percentage: number
        }
        ComputedFields: never
        Insert: {
          commission_payer?: string
          commission_percentage?: number
          id?: boolean
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage?: number
        }
        Update: {
          commission_payer?: string
          commission_percentage?: number
          id?: boolean
          updated_at?: string
          updated_by?: string | null
          vat_on_commission_percentage?: number
        }
        Relationships: []
      }
      pricing_settings_history: {
        Row: {
          changed_by: string | null
          created_at: string
          field: string
          id: string
          new_payer: string | null
          new_value: number | null
          previous_payer: string | null
          previous_value: number | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          field: string
          id?: string
          new_payer?: string | null
          new_value?: number | null
          previous_payer?: string | null
          previous_value?: number | null
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          field?: string
          id?: string
          new_payer?: string | null
          new_value?: number | null
          previous_payer?: string | null
          previous_value?: number | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          building_category: string | null
          building_number: string | null
          city: string | null
          code: string | null
          country: string | null
          created_at: string
          created_by: string | null
          description: string | null
          estate: string | null
          id: string
          landlord_id: string | null
          latitude: number | null
          longitude: number | null
          name: string
          number_of_units: number | null
          owner_type: string
          postal_code: string | null
          property_type: string
          route_id: number | null
          state: string | null
          status: Database["public"]["Enums"]["property_status"]
          street_id: number | null
          subtype: string | null
          updated_at: string
          updated_by: string | null
          zone_id: number | null
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          building_category?: string | null
          building_number?: string | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          estate?: string | null
          id?: string
          landlord_id?: string | null
          latitude?: number | null
          longitude?: number | null
          name: string
          number_of_units?: number | null
          owner_type?: string
          postal_code?: string | null
          property_type?: string
          route_id?: number | null
          state?: string | null
          status?: Database["public"]["Enums"]["property_status"]
          street_id?: number | null
          subtype?: string | null
          updated_at?: string
          updated_by?: string | null
          zone_id?: number | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          building_category?: string | null
          building_number?: string | null
          city?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          estate?: string | null
          id?: string
          landlord_id?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          number_of_units?: number | null
          owner_type?: string
          postal_code?: string | null
          property_type?: string
          route_id?: number | null
          state?: string | null
          status?: Database["public"]["Enums"]["property_status"]
          street_id?: number | null
          subtype?: string | null
          updated_at?: string
          updated_by?: string | null
          zone_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["route_id"]
          },
          {
            foreignKeyName: "properties_street_id_fkey"
            columns: ["street_id"]
            isOneToOne: false
            referencedRelation: "streets"
            referencedColumns: ["street_id"]
          },
          {
            foreignKeyName: "properties_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["zone_id"]
          },
        ]
      }
      property_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          property_id: string | null
          property_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          property_id?: string | null
          property_name?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          property_id?: string | null
          property_name?: string | null
        }
        Relationships: []
      }
      property_enquiries: {
        Row: {
          city: string
          created_at: string
          current_main_meter: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          message: string | null
          meters_needed: string[]
          phone: string
          premises: string | null
          property_type: string | null
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          current_main_meter?: string | null
          email: string
          first_name: string
          id?: string
          last_name: string
          message?: string | null
          meters_needed?: string[]
          phone: string
          premises?: string | null
          property_type?: string | null
        }
        Update: {
          city?: string
          created_at?: string
          current_main_meter?: string | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string | null
          meters_needed?: string[]
          phone?: string
          premises?: string | null
          property_type?: string | null
        }
        Relationships: []
      }
      property_landlords: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          landlord_id: string
          property_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          landlord_id: string
          property_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          landlord_id?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_landlords_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_photos: {
        Row: {
          caption: string | null
          category: string
          created_at: string
          id: string
          is_primary: boolean
          property_id: string
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          property_id: string
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          property_id?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_photos_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_auth_limits: {
        Row: {
          attempts: number
          key_hash: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key_hash: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      resident_enquiries: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          kind: string
          message: string
          reference: string
          resident_id: string
          staff_response: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind: string
          message: string
          reference?: string
          resident_id: string
          staff_response?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind?: string
          message?: string
          reference?: string
          resident_id?: string
          staff_response?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      resident_feedback: {
        Row: {
          category: string
          comment: string | null
          created_at: string
          id: string
          rating: number
          resident_id: string
          service_request_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          resident_id: string
          service_request_id?: string | null
        }
        Update: {
          category?: string
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          resident_id?: string
          service_request_id?: string | null
        }
        Relationships: []
      }
      resident_phone_challenges: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          delivered: boolean
          expires_at: string
          id: string
          phone: string
          resident_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          delivered?: boolean
          expires_at: string
          id: string
          phone: string
          resident_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          delivered?: boolean
          expires_at?: string
          id?: string
          phone?: string
          resident_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resident_phone_challenges_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_token_purchases: {
        Row: {
          amount: number
          checkout_request_id: string | null
          created_at: string
          error_message: string | null
          id: string
          meter_id: string
          mpesa_receipt_number: string | null
          mpesa_transaction_id: string | null
          phone: string
          request_id: string
          resident_id: string
          status: string
          token_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          checkout_request_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          meter_id: string
          mpesa_receipt_number?: string | null
          mpesa_transaction_id?: string | null
          phone: string
          request_id: string
          resident_id: string
          status?: string
          token_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          checkout_request_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          meter_id?: string
          mpesa_receipt_number?: string | null
          mpesa_transaction_id?: string | null
          phone?: string
          request_id?: string
          resident_id?: string
          status?: string
          token_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resident_token_purchases_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      routes: {
        Row: {
          created_at: string
          route_code: string
          route_id: number
          route_name: string
          status: string
          updated_at: string
          zone_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          route_code: string
          route_id?: never
          route_name: string
          status?: string
          updated_at?: string
          zone_id: number
        }
        Update: {
          created_at?: string
          route_code?: string
          route_id?: never
          route_name?: string
          status?: string
          updated_at?: string
          zone_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "routes_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["zone_id"]
          },
        ]
      }
      service_catalog: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_provider_profiles: {
        Row: {
          business_name: string | null
          city: string | null
          country: string | null
          county: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          first_name: string
          last_name: string
          logo_url: string | null
          middle_name: string | null
          postal_address: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          city?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          first_name: string
          last_name: string
          logo_url?: string | null
          middle_name?: string | null
          postal_address?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_name?: string | null
          city?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          first_name?: string
          last_name?: string
          logo_url?: string | null
          middle_name?: string | null
          postal_address?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_provider_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      service_provider_services: {
        Row: {
          catalog_id: string | null
          created_at: string
          description: string
          id: string
          provider_id: string
          service_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          catalog_id?: string | null
          created_at?: string
          description: string
          id?: string
          provider_id: string
          service_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          catalog_id?: string | null
          created_at?: string
          description?: string
          id?: string
          provider_id?: string
          service_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_provider_services_catalog_id_fkey"
            columns: ["catalog_id"]
            isOneToOne: false
            referencedRelation: "service_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_provider_services_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_provider_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      service_request_events: {
        Row: {
          actor_id: string | null
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          note: string | null
          request_id: string
          storage_path: string | null
          to_status: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          note?: string | null
          request_id: string
          storage_path?: string | null
          to_status?: string | null
          vendor_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          note?: string | null
          request_id?: string
          storage_path?: string | null
          to_status?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          assigned_at: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          final_reading: number | null
          id: string
          issue_type: string
          meter_id: string | null
          meter_status_after: string | null
          parts_used: string | null
          preferred_date: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          request_number: string
          resident_acknowledged: boolean
          resident_id: string | null
          resolution: string | null
          status: Database["public"]["Enums"]["service_request_status"]
          team_id: string | null
          technician_id: string | null
          updated_at: string
          vendor_id: string
          work_performed: string | null
          zone_id: number | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          final_reading?: number | null
          id?: string
          issue_type: string
          meter_id?: string | null
          meter_status_after?: string | null
          parts_used?: string | null
          preferred_date?: string | null
          priority?: Database["public"]["Enums"]["service_priority"]
          request_number?: string
          resident_acknowledged?: boolean
          resident_id?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          team_id?: string | null
          technician_id?: string | null
          updated_at?: string
          vendor_id: string
          work_performed?: string | null
          zone_id?: number | null
        }
        Update: {
          assigned_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          final_reading?: number | null
          id?: string
          issue_type?: string
          meter_id?: string | null
          meter_status_after?: string | null
          parts_used?: string | null
          preferred_date?: string | null
          priority?: Database["public"]["Enums"]["service_priority"]
          request_number?: string
          resident_acknowledged?: boolean
          resident_id?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          team_id?: string | null
          technician_id?: string | null
          updated_at?: string
          vendor_id?: string
          work_performed?: string | null
          zone_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "installation_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "installation_team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["zone_id"]
          },
        ]
      }
      sms_configurations: {
        Row: {
          account_id: string | null
          api_key: string | null
          api_secret: string | null
          api_url: string | null
          client_id: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          password: string | null
          provider_code: string
          provider_name: string
          sender_id: string | null
          status: string | null
          updated_at: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          api_key?: string | null
          api_secret?: string | null
          api_url?: string | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          password?: string | null
          provider_code: string
          provider_name: string
          sender_id?: string | null
          status?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          account_id?: string | null
          api_key?: string | null
          api_secret?: string | null
          api_url?: string | null
          client_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          password?: string | null
          provider_code?: string
          provider_name?: string
          sender_id?: string | null
          status?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      sms_messages: {
        Row: {
          configuration_id: string | null
          cost: string | null
          created_at: string | null
          created_by: string | null
          delivered_at: string | null
          delivery_status: string | null
          error_message: string | null
          id: string
          message: string
          message_type: number | null
          provider_message_id: string | null
          recipient_phone: string
          ref_id: string | null
          sender_id: string | null
          sent_at: string | null
          status: string | null
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          configuration_id?: string | null
          cost?: string | null
          created_at?: string | null
          created_by?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          error_message?: string | null
          id?: string
          message: string
          message_type?: number | null
          provider_message_id?: string | null
          recipient_phone: string
          ref_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string | null
          vendor_id?: string | null
        }
        Update: {
          configuration_id?: string | null
          cost?: string | null
          created_at?: string | null
          created_by?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          error_message?: string | null
          id?: string
          message?: string
          message_type?: number | null
          provider_message_id?: string | null
          recipient_phone?: string
          ref_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_messages_configuration_id_fkey"
            columns: ["configuration_id"]
            isOneToOne: false
            referencedRelation: "sms_configurations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_messages_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      streets: {
        Row: {
          created_at: string
          postal_code: string | null
          route_id: number
          street_id: number
          street_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          postal_code?: string | null
          route_id: number
          street_id?: never
          street_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          postal_code?: string | null
          route_id?: number
          street_id?: never
          street_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "streets_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["route_id"]
          },
        ]
      }
      token_checker_limits: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts: number
          key: string
          window_start: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      token_sms_logs: {
        Row: {
          actor_id: string | null
          created_at: string
          error: string | null
          id: string
          phone: string
          status: Database["public"]["Enums"]["sms_delivery_status"]
          token_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          phone: string
          status?: Database["public"]["Enums"]["sms_delivery_status"]
          token_id: string
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          phone?: string
          status?: Database["public"]["Enums"]["sms_delivery_status"]
          token_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "token_sms_logs_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "meter_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_assignments: {
        Row: {
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          notes: string | null
          role: Database["public"]["Enums"]["assignment_role"]
          start_date: string
          unit_id: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          notes?: string | null
          role: Database["public"]["Enums"]["assignment_role"]
          start_date?: string
          unit_id: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          notes?: string | null
          role?: Database["public"]["Enums"]["assignment_role"]
          start_date?: string
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_assignments_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          unit_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_audit_logs_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          bedrooms: number | null
          building: string | null
          created_at: string
          created_by: string | null
          electricity_meter_active: boolean
          electricity_meter_no: string | null
          floor: string | null
          gas_meter_active: boolean
          gas_meter_no: string | null
          id: string
          notes: string | null
          property_id: string
          status: Database["public"]["Enums"]["unit_status"]
          unit_number: string
          unit_type: string | null
          updated_at: string
          updated_by: string | null
          water_meter_active: boolean
          water_meter_no: string | null
        }
        ComputedFields: never
        Insert: {
          bedrooms?: number | null
          building?: string | null
          created_at?: string
          created_by?: string | null
          electricity_meter_active?: boolean
          electricity_meter_no?: string | null
          floor?: string | null
          gas_meter_active?: boolean
          gas_meter_no?: string | null
          id?: string
          notes?: string | null
          property_id: string
          status?: Database["public"]["Enums"]["unit_status"]
          unit_number: string
          unit_type?: string | null
          updated_at?: string
          updated_by?: string | null
          water_meter_active?: boolean
          water_meter_no?: string | null
        }
        Update: {
          bedrooms?: number | null
          building?: string | null
          created_at?: string
          created_by?: string | null
          electricity_meter_active?: boolean
          electricity_meter_no?: string | null
          floor?: string | null
          gas_meter_active?: boolean
          gas_meter_no?: string | null
          id?: string
          notes?: string | null
          property_id?: string
          status?: Database["public"]["Enums"]["unit_status"]
          unit_number?: string
          unit_type?: string | null
          updated_at?: string
          updated_by?: string | null
          water_meter_active?: boolean
          water_meter_no?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "units_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      user_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          address: string | null
          bio: string | null
          building: string | null
          created_at: string
          created_by: string | null
          email: string | null
          email_verified_at: string | null
          id: string
          id_number: string | null
          move_in_date: string | null
          name: string | null
          notes: string | null
          phone: string | null
          profile_image: string | null
          profile_image_url: string | null
          property: string | null
          status: Database["public"]["Enums"]["user_status"]
          unit_number: string | null
          updated_at: string
          updated_by: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          bio?: string | null
          building?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          email_verified_at?: string | null
          id: string
          id_number?: string | null
          move_in_date?: string | null
          name?: string | null
          notes?: string | null
          phone?: string | null
          profile_image?: string | null
          profile_image_url?: string | null
          property?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          unit_number?: string | null
          updated_at?: string
          updated_by?: string | null
          username?: string | null
        }
        Update: {
          address?: string | null
          bio?: string | null
          building?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          email_verified_at?: string | null
          id?: string
          id_number?: string | null
          move_in_date?: string | null
          name?: string | null
          notes?: string | null
          phone?: string | null
          profile_image?: string | null
          profile_image_url?: string | null
          property?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          unit_number?: string | null
          updated_at?: string
          updated_by?: string | null
          username?: string | null
        }
        Relationships: []
      }
      vending_commission_terms: {
        Row: {
          commission_amount: number
          commission_payer: string
          commission_percentage: number
          confirmed_vend_result: Json | null
          created_at: string
          gross_amount: number
          id: string
          meter_id: string
          net_amount: number
          owner_id: string | null
          owner_name: string | null
          owner_type: string | null
          price_per_unit: number
          request_key: string
          token_units: number
          vat_on_commission_amount: number
          vat_on_commission_percentage: number
          vend_by_unit: boolean
          vend_state: string
        }
        ComputedFields: never
        Insert: {
          commission_amount: number
          commission_payer: string
          commission_percentage: number
          confirmed_vend_result?: Json | null
          created_at?: string
          gross_amount: number
          id?: string
          meter_id: string
          net_amount: number
          owner_id?: string | null
          owner_name?: string | null
          owner_type?: string | null
          price_per_unit: number
          request_key: string
          token_units: number
          vat_on_commission_amount: number
          vat_on_commission_percentage: number
          vend_by_unit: boolean
          vend_state?: string
        }
        Update: {
          commission_amount?: number
          commission_payer?: string
          commission_percentage?: number
          confirmed_vend_result?: Json | null
          created_at?: string
          gross_amount?: number
          id?: string
          meter_id?: string
          net_amount?: number
          owner_id?: string | null
          owner_name?: string | null
          owner_type?: string | null
          price_per_unit?: number
          request_key?: string
          token_units?: number
          vat_on_commission_amount?: number
          vat_on_commission_percentage?: number
          vend_by_unit?: boolean
          vend_state?: string
        }
        Relationships: [
          {
            foreignKeyName: "vending_commission_terms_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
        ]
      }
      vending_integration_logs: {
        Row: {
          actor_id: string | null
          created_at: string
          duration_ms: number | null
          endpoint: string | null
          error_code: string | null
          error_message: string | null
          http_status: number | null
          id: string
          meter_id: string | null
          meter_number: string | null
          operation: string
          provider_reference: string | null
          provider_result_code: string | null
          request_at: string
          request_payload: Json | null
          response_at: string | null
          response_payload: Json | null
          software_code: string | null
          success: boolean
          supplier_id: string | null
          token_id: string | null
          vending_software_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          duration_ms?: number | null
          endpoint?: string | null
          error_code?: string | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          meter_id?: string | null
          meter_number?: string | null
          operation: string
          provider_reference?: string | null
          provider_result_code?: string | null
          request_at?: string
          request_payload?: Json | null
          response_at?: string | null
          response_payload?: Json | null
          software_code?: string | null
          success?: boolean
          supplier_id?: string | null
          token_id?: string | null
          vending_software_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          duration_ms?: number | null
          endpoint?: string | null
          error_code?: string | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          meter_id?: string | null
          meter_number?: string | null
          operation?: string
          provider_reference?: string | null
          provider_result_code?: string | null
          request_at?: string
          request_payload?: Json | null
          response_at?: string | null
          response_payload?: Json | null
          software_code?: string | null
          success?: boolean
          supplier_id?: string | null
          token_id?: string | null
          vending_software_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vending_integration_logs_meter_id_fkey"
            columns: ["meter_id"]
            isOneToOne: false
            referencedRelation: "meters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vending_integration_logs_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "meter_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vending_integration_logs_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "meter_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vending_integration_logs_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: false
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      vending_software: {
        Row: {
          archived_at: string | null
          code: string | null
          created_at: string
          created_by: string | null
          description: string | null
          logo_url: string | null
          name: string
          status: string
          updated_at: string
          updated_by: string | null
          vending_software_id: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          logo_url?: string | null
          name: string
          status?: string
          updated_at?: string
          updated_by?: string | null
          vending_software_id?: string
          version?: string | null
        }
        Update: {
          archived_at?: string | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          logo_url?: string | null
          name?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
          vending_software_id?: string
          version?: string | null
        }
        Relationships: []
      }
      vending_software_api_settings: {
        Row: {
          api_company_name: string | null
          api_login: string | null
          api_maintenance_clear_credit: string | null
          api_maintenance_clear_tamper: string | null
          api_maintenance_set_overdraft_limit: string | null
          api_password: string | null
          api_pos_purchase: string | null
          api_taas_id: string | null
          api_taas_password: string | null
          api_user_name: string | null
          api_vend_password: string | null
          created_at: string
          id: string
          updated_at: string
          vending_software_id: string
        }
        ComputedFields: never
        Insert: {
          api_company_name?: string | null
          api_login?: string | null
          api_maintenance_clear_credit?: string | null
          api_maintenance_clear_tamper?: string | null
          api_maintenance_set_overdraft_limit?: string | null
          api_password?: string | null
          api_pos_purchase?: string | null
          api_taas_id?: string | null
          api_taas_password?: string | null
          api_user_name?: string | null
          api_vend_password?: string | null
          created_at?: string
          id?: string
          updated_at?: string
          vending_software_id: string
        }
        Update: {
          api_company_name?: string | null
          api_login?: string | null
          api_maintenance_clear_credit?: string | null
          api_maintenance_clear_tamper?: string | null
          api_maintenance_set_overdraft_limit?: string | null
          api_password?: string | null
          api_pos_purchase?: string | null
          api_taas_id?: string | null
          api_taas_password?: string | null
          api_user_name?: string | null
          api_vend_password?: string | null
          created_at?: string
          id?: string
          updated_at?: string
          vending_software_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vending_software_api_settings_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: true
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      vending_software_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          meter_id: string | null
          new_status: string | null
          previous_status: string | null
          reason: string | null
          software_name: string | null
          vending_software_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          meter_id?: string | null
          new_status?: string | null
          previous_status?: string | null
          reason?: string | null
          software_name?: string | null
          vending_software_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          meter_id?: string | null
          new_status?: string | null
          previous_status?: string | null
          reason?: string | null
          software_name?: string | null
          vending_software_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vending_software_audit_logs_vending_software_id_fkey"
            columns: ["vending_software_id"]
            isOneToOne: false
            referencedRelation: "vending_software"
            referencedColumns: ["vending_software_id"]
          },
        ]
      }
      vendor_application_events: {
        Row: {
          actor_id: string | null
          application_id: string
          created_at: string
          detail: string
          event_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          application_id: string
          created_at?: string
          detail?: string
          event_type: string
          id?: string
        }
        Update: {
          actor_id?: string | null
          application_id?: string
          created_at?: string
          detail?: string
          event_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "vendor_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_application_limits: {
        Row: {
          attempts: number
          key: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key: string
          started_at?: string
        }
        Update: {
          attempts?: number
          key?: string
          started_at?: string
        }
        Relationships: []
      }
      vendor_applications: {
        Row: {
          business_name: string
          business_type: string
          consent: boolean
          contact_name: string
          contact_preference: string
          description: string
          email: string
          email_attempt: number
          email_attempted_at: string | null
          email_status: string
          id: string
          location: string
          phone: string
          processing_at: string | null
          processing_by: string | null
          reference: string
          registration_number: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          services: string[]
          sms_attempt: number
          sms_attempted_at: string | null
          sms_status: string
          status: string
          submission_key: string
          submitted_at: string
          vendor_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          business_type: string
          consent: boolean
          contact_name: string
          contact_preference: string
          description?: string
          email: string
          email_attempt?: number
          email_attempted_at?: string | null
          email_status?: string
          id?: string
          location: string
          phone: string
          processing_at?: string | null
          processing_by?: string | null
          reference?: string
          registration_number?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          services: string[]
          sms_attempt?: number
          sms_attempted_at?: string | null
          sms_status?: string
          status?: string
          submission_key: string
          submitted_at?: string
          vendor_user_id?: string | null
        }
        Update: {
          business_name?: string
          business_type?: string
          consent?: boolean
          contact_name?: string
          contact_preference?: string
          description?: string
          email?: string
          email_attempt?: number
          email_attempted_at?: string | null
          email_status?: string
          id?: string
          location?: string
          phone?: string
          processing_at?: string | null
          processing_by?: string | null
          reference?: string
          registration_number?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          services?: string[]
          sms_attempt?: number
          sms_attempted_at?: string | null
          sms_status?: string
          status?: string
          submission_key?: string
          submitted_at?: string
          vendor_user_id?: string | null
        }
        Relationships: []
      }
      vendor_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          resource_id: string | null
          resource_type: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type?: string | null
          vendor_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type?: string | null
          vendor_id?: string
        }
        Relationships: []
      }
      vendor_sms_configurations: {
        Row: {
          account_id: string | null
          api_key: string | null
          api_secret: string | null
          api_url: string | null
          client_id: string | null
          created_at: string
          created_by: string | null
          default_country_code: string
          delivery_receipt_callback_url: string | null
          id: string
          is_enabled: boolean
          message_type: number
          password: string | null
          sender_id: string | null
          sms_configuration_id: string
          updated_at: string
          updated_by: string | null
          username: string | null
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          api_key?: string | null
          api_secret?: string | null
          api_url?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          default_country_code?: string
          delivery_receipt_callback_url?: string | null
          id?: string
          is_enabled?: boolean
          message_type?: number
          password?: string | null
          sender_id?: string | null
          sms_configuration_id: string
          updated_at?: string
          updated_by?: string | null
          username?: string | null
          vendor_id: string
        }
        Update: {
          account_id?: string | null
          api_key?: string | null
          api_secret?: string | null
          api_url?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          default_country_code?: string
          delivery_receipt_callback_url?: string | null
          id?: string
          is_enabled?: boolean
          message_type?: number
          password?: string | null
          sender_id?: string | null
          sms_configuration_id?: string
          updated_at?: string
          updated_by?: string | null
          username?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_sms_configurations_sms_configuration_id_fkey"
            columns: ["sms_configuration_id"]
            isOneToOne: false
            referencedRelation: "sms_configurations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_sms_configurations_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_tenant_applications: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          id: string
          messages: NonNullable<Json>
          resident_id: string | null
          status: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          messages?: NonNullable<Json>
          resident_id?: string | null
          status?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          messages?: NonNullable<Json>
          resident_id?: string | null
          status?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      zone_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          changes: NonNullable<Json>
          created_at: string
          id: string
          zone_id: number | null
          zone_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          zone_id?: number | null
          zone_name?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: NonNullable<Json>
          created_at?: string
          id?: string
          zone_id?: number | null
          zone_name?: string | null
        }
        Relationships: []
      }
      zones: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          status: string
          updated_at: string
          vendor_id: string | null
          zone_id: number
          zone_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          status?: string
          updated_at?: string
          vendor_id?: string | null
          zone_id?: never
          zone_name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          status?: string
          updated_at?: string
          vendor_id?: string | null
          zone_id?: never
          zone_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "zones_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      bank_payment_records: {
        Row: {
          attempts: number | null
          auto_retry_count: number | null
          bank: string | null
          bank_reference: string | null
          bill_ref_number: string | null
          business_short_code: string | null
          created_at: string | null
          error_code: string | null
          error_message: string | null
          id: string | null
          meter_number: string | null
          mobile: string | null
          narrative: string | null
          next_retry_at: string | null
          payer_name: string | null
          payment_status: string | null
          processed_at: string | null
          sms_status: string | null
          source: string | null
          status: string | null
          token_id: string | null
          trans_amount: number | null
          trans_id: string | null
          trans_time: string | null
          trans_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      owner_commission_balances: {
        Row: {
          commission_liability: number | null
          owner_id: string | null
          owner_type: string | null
          total_liability: number | null
          vat_liability: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      transaction_records: {
        Row: {
          action: string | null
          amount_paid: number | null
          bank: string | null
          bank_notification_id: string | null
          commission_amount: number | null
          commission_payer: string | null
          commission_percentage: number | null
          error_message: string | null
          meter_id: string | null
          meter_number: string | null
          mobile: string | null
          owner_commission_liability: number | null
          owner_id: string | null
          owner_name: string | null
          owner_type: string | null
          payment_status: string | null
          provider_reference: string | null
          record_id: string | null
          sms_at: string | null
          sms_status: string | null
          tariff: number | null
          token: string | null
          token_id: string | null
          token_status: string | null
          tokenizable_amount: number | null
          trans_id: string | null
          txn_at: string | null
          units: number | null
          vat_on_commission_amount: number | null
          vat_on_commission_percentage: number | null
          vending_software: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_meter_assignment: {
        Args: {
          p_action: string
          p_holder: string
          p_holder_id: string
          p_meter_ids: string[]
        }
        Returns: Json
      }
      begin_payg_payment: {
        Args: {
          p_config: string
          p_hash: string
          p_phone: string
          p_plan: string
          p_request: string
          p_resident: string
        }
        Returns: Json
      }
      bulk_add_meters: { Args: { p_payload: Json }; Returns: Json }
      can_manage_property_landlords: {
        Args: { p_property: string }
        Returns: boolean
      }
      chat_admin_conversations: {
        Args: {
          p_from?: string
          p_status?: string
          p_to?: string
          p_type?: string
        }
        Returns: {
          conversation_type: string
          created_at: string
          id: string
          last_message_at: string
          member_roles: string[]
          members: string
          message_count: number
          title: string
        }[]
      }
      chat_admin_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      chat_attachment_allowed: { Args: { p_path: string }; Returns: boolean }
      chat_conversation_list: {
        Args: Record<PropertyKey, never>
        Returns: {
          conversation_type: string
          description: string
          group_photo: string
          id: string
          is_active: boolean
          is_archived: boolean
          is_muted: boolean
          is_pinned: boolean
          last_is_deleted: boolean
          last_message: string
          last_message_at: string
          last_message_type: string
          last_sender_id: string
          manual_unread: boolean
          member_count: number
          my_role: string
          other_last_seen: string
          other_name: string
          other_photo: string
          other_role: string
          other_user_id: string
          title: string
          unread_count: number
        }[]
      }
      chat_directory: {
        Args: { p_search?: string }
        Returns: {
          chat_role: string
          email: string
          id: string
          name: string
          profile_image: string
        }[]
      }
      chat_enabled: { Args: Record<PropertyKey, never>; Returns: boolean }
      chat_group_directory: {
        Args: { p_search?: string }
        Returns: {
          chat_role: string
          email: string
          id: string
          name: string
          profile_image: string
        }[]
      }
      chat_member_directory: {
        Args: { p_conversation: string }
        Returns: {
          chat_role: string
          is_active: boolean
          last_seen_at: string
          member_role: string
          name: string
          profile_image: string
          user_id: string
        }[]
      }
      chat_private_context: { Args: { p_conversation: string }; Returns: Json }
      chat_property_group_options: {
        Args: { p_search?: string }
        Returns: {
          id: string
          name: string
          residents: number
        }[]
      }
      chat_require_sender: { Args: Record<PropertyKey, never>; Returns: string }
      chat_resident_group_directory: {
        Args: { p_conversation: string; p_search?: string }
        Returns: {
          chat_role: string
          email: string
          id: string
          name: string
          profile_image: string
        }[]
      }
      chat_ring: {
        Args: { p_conversation: string; p_event: string }
        Returns: undefined
      }
      chat_role: { Args: { p_user: string }; Returns: string }
      chat_unread_total: { Args: Record<PropertyKey, never>; Returns: number }
      chat_viewing: {
        Args: { p_conversation: string; p_visible: boolean }
        Returns: undefined
      }
      chat_visible_message: {
        Args: { p_conversation: string; p_created: string }
        Returns: boolean
      }
      claim_vendor_application_review: {
        Args: {
          p_actor: string
          p_decision: string
          p_id: string
          p_reason?: string
        }
        Returns: {
          business_name: string
          business_type: string
          consent: boolean
          contact_name: string
          contact_preference: string
          description: string
          email: string
          email_attempt: number
          email_attempted_at: string | null
          email_status: string
          id: string
          location: string
          phone: string
          processing_at: string | null
          processing_by: string | null
          reference: string
          registration_number: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          services: string[]
          sms_attempt: number
          sms_attempted_at: string | null
          sms_status: string
          status: string
          submission_key: string
          submitted_at: string
          vendor_user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "vendor_applications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      complete_vendor_application: {
        Args: { p_actor: string; p_id: string }
        Returns: undefined
      }
      complete_vendor_resident_import: {
        Args: {
          p_actor: string
          p_email: string
          p_name: string
          p_property: string
          p_resident: string
          p_unit: string
        }
        Returns: undefined
      }
      confirm_payg_payment: {
        Args: {
          p_attempt: string
          p_message: string
          p_receipt: string
          p_success: boolean
        }
        Returns: boolean
      }
      consume_resident_auth_limit: {
        Args: { p_key: string; p_limit: number; p_window: number }
        Returns: boolean
      }
      consume_resident_phone_challenge: {
        Args: { p_hash: string; p_id: string }
        Returns: string
      }
      consume_vendor_application_limit: {
        Args: { p_key: string }
        Returns: boolean
      }
      correct_bank_payment_meter_for_retry: {
        Args: {
          p_id: string
          p_meter: string
          p_reason: string
          p_updated_at: string
        }
        Returns: Json
      }
      create_group_chat: {
        Args: { p_description: string; p_members: string[]; p_title: string }
        Returns: string
      }
      create_property_group_chat: {
        Args: { p_description?: string; p_property: string; p_title: string }
        Returns: string
      }
      create_resident_phone_challenge: {
        Args: {
          p_hash: string
          p_id: string
          p_phone: string
          p_resident: string
        }
        Returns: undefined
      }
      create_resident_service_request: {
        Args: {
          p_description: string
          p_issue: string
          p_meter: string
          p_photos: string[]
          p_preferred: string
          p_priority: Database["public"]["Enums"]["service_priority"]
          p_resident: string
          p_vendor: string
        }
        Returns: Json
      }
      create_vendor_property_unit: { Args: { p_input: Json }; Returns: string }
      delete_chat_message: { Args: { p_message: string }; Returns: undefined }
      edit_chat_message: {
        Args: { p_message: string; p_text: string }
        Returns: undefined
      }
      find_resident_phone_account: {
        Args: { p_phone: string }
        Returns: {
          id: string
          phone: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      import_meter_unit_assignment: {
        Args: {
          p_meter: string
          p_portal: string
          p_property: string
          p_resident: string
          p_type: string
          p_unit: string
        }
        Returns: Json
      }
      is_chat_member: { Args: { p_conversation: string }; Returns: boolean }
      is_landlord_account: { Args: { p_user: string }; Returns: boolean }
      landlord_managing_vendors: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
        }[]
      }
      landlord_meter_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      landlord_property_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      landlord_unit_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      manage_group_member: {
        Args: { p_action: string; p_conversation: string; p_user: string }
        Returns: undefined
      }
      mark_chat_delivered: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_chat_read: { Args: { p_conversation: string }; Returns: undefined }
      meter_assignment_csv_references: {
        Args: { p_portal: string }
        Returns: Json
      }
      normalize_resident_phone: { Args: { p_phone: string }; Returns: string }
      owner_commission_linked_properties: {
        Args: { p_owner: string; p_type: string }
        Returns: {
          address_line1: string | null
          address_line2: string | null
          building_category: string | null
          building_number: string | null
          city: string | null
          code: string | null
          country: string | null
          created_at: string
          created_by: string | null
          description: string | null
          estate: string | null
          id: string
          landlord_id: string | null
          latitude: number | null
          longitude: number | null
          name: string
          number_of_units: number | null
          owner_type: string
          postal_code: string | null
          property_type: string
          route_id: number | null
          state: string | null
          status: Database["public"]["Enums"]["property_status"]
          street_id: number | null
          subtype: string | null
          updated_at: string
          updated_by: string | null
          zone_id: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "properties"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      public_token_checker: {
        Args: {
          p_history?: boolean
          p_meter_number: string
          p_request_key: string
        }
        Returns: Json
      }
      report_chat_message: {
        Args: { p_message: string; p_reason: string }
        Returns: undefined
      }
      resident_can_read_payg_summary: {
        Args: { p_vendor: string }
        Returns: boolean
      }
      resident_evidence_unattached: {
        Args: { p_path: string }
        Returns: boolean
      }
      resident_google_access: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      resolve_chat_report: {
        Args: {
          p_note: string
          p_remove: boolean
          p_report: string
          p_status: string
        }
        Returns: undefined
      }
      review_payg_application: {
        Args: { p_id: string; p_note: string; p_status: string }
        Returns: undefined
      }
      send_chat_message: {
        Args: {
          p_attachment_name?: string
          p_attachment_path?: string
          p_attachment_size?: number
          p_attachment_type?: string
          p_conversation: string
          p_forward_from?: string
          p_message: string
          p_reply_to?: string
        }
        Returns: string
      }
      set_chat_flags: {
        Args: { p_conversation: string; p_flag: string; p_value: boolean }
        Returns: undefined
      }
      set_chat_suspension: {
        Args: { p_reason: string; p_suspend: boolean; p_user: string }
        Returns: undefined
      }
      start_private_chat: { Args: { p_other: string }; Returns: string }
      update_group_chat: {
        Args: {
          p_conversation: string
          p_description: string
          p_photo: string
          p_title: string
        }
        Returns: undefined
      }
      vendor_can_access_zone: {
        Args: { _vendor: string; _zone: number }
        Returns: boolean
      }
      vendor_price_commissions: {
        Args: Record<PropertyKey, never>
        Returns: {
          commission_payer: string
          commission_percentage: number
          meter_id: string
          vat_on_commission_percentage: number
        }[]
      }
      vendor_resident_list_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      vendor_resident_management_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      vendor_zone_ids: {
        Args: { _vendor: string }
        Returns: {
          zone_id: number
        }[]
      }
      was_chat_member: { Args: { p_conversation: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "resident"
        | "landlord"
        | "vendor"
        | "agent"
        | "service_provider"
      assignment_role: "resident" | "landlord"
      installation_assignment_status:
        | "pending"
        | "scheduled"
        | "assigned"
        | "in_progress"
        | "completed"
        | "failed"
        | "cancelled"
      meter_installation_status:
        | "not_installed"
        | "scheduled"
        | "installed"
        | "failed"
        | "replaced"
      meter_token_action:
        | "credit"
        | "key_change"
        | "clear_tamper"
        | "clear_credit"
        | "set_max_overdraft"
      meter_token_status: "issued" | "revoked" | "expired"
      meter_utility_type: "Electricity" | "Water" | "Gas" | "Multi-Utility"
      payment_status: "pending" | "completed" | "failed" | "cancelled"
      property_status: "active" | "archived"
      service_priority: "low" | "medium" | "high" | "critical"
      service_request_status:
        | "open"
        | "assigned"
        | "in_progress"
        | "resolved"
        | "closed"
        | "cancelled"
      sms_delivery_status: "queued" | "sent" | "failed"
      supplier_status: "Active" | "Inactive" | "Suspended"
      unit_status: "vacant" | "occupied" | "maintenance" | "archived" | "active"
      user_status: "active" | "inactive" | "suspended" | "pending"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "user",
        "resident",
        "landlord",
        "vendor",
        "agent",
        "service_provider",
      ],
      assignment_role: ["resident", "landlord"],
      installation_assignment_status: [
        "pending",
        "scheduled",
        "assigned",
        "in_progress",
        "completed",
        "failed",
        "cancelled",
      ],
      meter_installation_status: [
        "not_installed",
        "scheduled",
        "installed",
        "failed",
        "replaced",
      ],
      meter_token_action: [
        "credit",
        "key_change",
        "clear_tamper",
        "clear_credit",
        "set_max_overdraft",
      ],
      meter_token_status: ["issued", "revoked", "expired"],
      meter_utility_type: ["Electricity", "Water", "Gas", "Multi-Utility"],
      payment_status: ["pending", "completed", "failed", "cancelled"],
      property_status: ["active", "archived"],
      service_priority: ["low", "medium", "high", "critical"],
      service_request_status: [
        "open",
        "assigned",
        "in_progress",
        "resolved",
        "closed",
        "cancelled",
      ],
      sms_delivery_status: ["queued", "sent", "failed"],
      supplier_status: ["Active", "Inactive", "Suspended"],
      unit_status: ["vacant", "occupied", "maintenance", "archived", "active"],
      user_status: ["active", "inactive", "suspended", "pending"],
    },
  },
} as const
