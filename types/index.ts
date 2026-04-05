export interface Profile {
    id: string;
    name: string;
    avatar_url?: string;
    reputation?: number;
    mobile?: string;
    upi_id?: string;
    gender?: string;
    available_for?: string[];
    is_marquee?: boolean;
    total_spent?: number;
    total_earned?: number;
    expo_push_token?: string;
    bio?: string;
    created_at?: string;
    referral_code?: string;
    referral_activated?: boolean;
    is_banned?: boolean;
    pro_tier?: 'standard' | 'hustler' | 'mogul';
    wallet_balance?: number;
    has_license?: boolean;
    reliability_score?: number;
    behavioral_embedding?: number[];
    
    // Reverse Bounty / Shop Fields
    account_type?: 'personal' | 'business';
    business_name?: string;
    service_radius_km?: number;
    catalog?: string[];
    is_verified_shop?: boolean;
    business_address?: string;
    business_lat?: number;
    business_lng?: number;
}

export interface Application {
    id: string;
    drop_id: string;
    seeker_id: string;
    status: 'pending' | 'accepted' | 'rejected';
    message?: string;
    created_at: string;
    seeker?: Profile;
    drop?: Drop;
}

export interface Drop {
    id: string;
    host_id: string;
    title: string;
    description?: string;
    bounty: number;
    currency: string;
    type: 'Work' | 'Instant' | 'Hire' | 'Dating';
    tags?: string[];
    image_url?: string;
    location_lat?: number;
    location_lng?: number;
    location_name?: string;
    status: 'open' | 'active' | 'completed' | 'cancelled';
    scheduled_at?: string;
    paid?: boolean;
    created_at?: string;

    // AI-Generated Fields
    dynamic_category?: string;
    skills_required?: string[];
    urgency_level?: string;
    hard_constraints?: string[];
    vector_embedding?: number[];

    // Joined fields (optional, populated when fetching with joins)
    // Joined fields (optional, populated when fetching with joins)
    host?: Profile;
    worker_id?: string;
    applications?: Application[];

    // Legacy fields (kept for compatibility during migration, marked optional)
    hiringType?: string;
    duration?: string;
    isInsured?: boolean;
    distance?: string;
    mode?: string; // Deprecated - kept to avoid breaking old data
    location?: { // Legacy nested location
        lat: number;
        lng: number;
        name?: string;
    };
}

export interface Rating {
    id: string;
    drop_id: string;
    rater_id: string;
    ratee_id: string;
    rating: number; // 1-5
    comment?: string;
    created_at: string;
}

export interface Referral {
    id: string;
    referrer_id: string;
    referred_id: string;
    status: 'active' | 'rewarded';
    created_at: string;
    updated_at: string;
    // Joined field
    referrer?: Profile;
    referred?: Profile;
}
