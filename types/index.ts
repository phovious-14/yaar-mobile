export interface Profile {
    id: string;
    buyer_id?: string;
    supplier_id?: string;
    name: string;
    mobile?: string;
    bio?: string;
    account_type?: 'personal' | 'business';
    business_name?: string;
    business_address?: string;
    location?: string;
    service_radius_km?: number;
    catalog?: string[];
    is_verified_shop?: boolean;
    wallet_balance?: number;
    credit_system_enabled?: boolean;
    reputation?: number;
    response_score?: number;
    expo_push_token?: string;
    accepting_leads?: boolean;
    notification_frequency?: 'essential' | 'balanced' | 'more';
    quiet_hours_enabled?: boolean;
    quiet_hours_start?: string;
    quiet_hours_end?: string;
    notification_timezone?: string;
    weekly_digest_enabled?: boolean;
    retention_push_enabled?: boolean;
    urgent_leads_during_quiet_hours?: boolean;
}

export interface WeeklySourcingDigest {
    title: string;
    body: string;
    metrics: {
        new_quotes: number;
        needs_action: number;
        confirmed: number;
        expiring: number;
    };
}

export type InquiryStatus = 'draft_inquiry' | 'missing_specs' | 'ready_to_route' | 'routed_to_suppliers' | 'waiting_for_quotes' | 'quote_incomplete' | 'quotes_ready' | 'buyer_reviewing' | 'supplier_selected' | 'closed' | 'cancelled' | 'expired' | 'human_review';
export type WorkflowState = 'needs_details' | 'team_review' | 'ready_to_send' | 'matching' | 'no_suppliers_found' | 'quotes_ready' | 'confirmed' | 'response_needed' | 'quote_submitted' | 'won' | 'closed' | 'cancelled' | 'expired';
export type WorkflowTone = 'action' | 'routing' | 'ready' | 'locked' | 'blocked' | 'muted';

export interface InquiryAttachment {
    id: string;
    inquiry_id: string;
    filename: string;
    content_type: string;
    size_bytes: number;
    content_path: string;
    created_at?: string | null;
}

export interface AppNotification {
    id: string;
    title: string;
    body: string;
    category: string;
    priority: string;
    data: {
        event?: string;
        persona?: string;
        inquiry_id?: string;
        route_id?: string;
        path?: string;
        [key: string]: unknown;
    };
    read_at?: string | null;
    created_at?: string | null;
}

export interface SpecQuestion {
    field: string;
    label: string;
    question: string;
    options: string[];
    input_type?: 'single_select' | 'multi_select' | 'number' | 'text';
    unit_type?: string | null;
    allow_custom?: boolean;
    allow_unknown?: boolean;
    progress?: {
        current: number;
        total: number;
        remaining: number;
    };
}

export interface Inquiry {
    id: string;
    code?: string;
    buyer_id?: string;
    raw_message: string;
    structured_json: {
        category?: string;
        product?: string;
        material?: string;
        quantity?: string | number;
        specs?: Record<string, unknown>;
        [key: string]: unknown;
    };
    status: InquiryStatus;
    workflow_state?: WorkflowState;
    workflow_label?: string;
    next_action?: string;
    workflow_tone?: WorkflowTone;
    is_terminal?: boolean;
    missing_fields: string[];
    next_question?: SpecQuestion | null;
    location?: string;
    delivery_area?: string;
    urgency?: string;
    expires_at?: string;
    metadata_json?: {
        product_name?: string;
        confirmed_quote_id?: string;
        confirmed_supplier_id?: string;
        confirmed_supplier_phone?: string;
        prefilled_review?: boolean;
        routing_outcome?: string;
        no_suppliers_found?: boolean;
        [key: string]: unknown;
    };
    shared_contact?: {
        role: 'buyer' | 'supplier';
        name?: string | null;
        business_name?: string | null;
        phone: string;
    } | null;
    quote_count?: number;
    route_id?: string;
    route_status?: string;
    source_channel?: 'app' | 'whatsapp' | 'webform' | string;
    supplier_outcome?: 'pending' | 'won' | 'lost' | null;
    can_quote?: boolean | null;
    attachments?: InquiryAttachment[];
    created_at: string;
    updated_at: string;
    buyer?: Profile;
    routes?: InquirySupplierRoute[];
    quotes?: Quote[];
}

export interface Quote {
    id: string;
    inquiry_id: string;
    supplier_id: string;
    structured_json: Record<string, unknown>;
    price?: number;
    currency: string;
    unit?: string;
    availability?: string;
    delivery_time?: string;
    minimum_order_qty?: number;
    notes?: string;
    created_at: string;
    updated_at: string;
    supplier?: Profile;
    inquiry?: Inquiry;
}

export interface InquirySupplierRoute {
    id: string;
    inquiry_id: string;
    supplier_id: string;
    status: 'sent' | 'replied' | 'declined' | 'no_response' | 'failed' | 'expired';
    sent_at?: string;
    replied_at?: string;
    retry_count: number;
    metadata_json?: Record<string, unknown>;
    last_error?: string;
    created_at: string;
    updated_at: string;
}

export interface BuyerRequestDetail {
    request: Inquiry;
    quotes: Quote[];
}

export interface SupplierLeadDetail {
    lead: Inquiry;
    quote?: Quote | null;
}
