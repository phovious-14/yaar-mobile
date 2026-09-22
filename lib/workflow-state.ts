import type { Inquiry, InquiryStatus, WorkflowState, WorkflowTone } from '../types';

const buyerFallback: Partial<Record<InquiryStatus, WorkflowState>> = {
    draft_inquiry: 'needs_details',
    missing_specs: 'needs_details',
    human_review: 'team_review',
    ready_to_route: 'ready_to_send',
    routed_to_suppliers: 'matching',
    waiting_for_quotes: 'matching',
    quote_incomplete: 'matching',
    quotes_ready: 'quotes_ready',
    buyer_reviewing: 'quotes_ready',
    supplier_selected: 'confirmed',
    closed: 'closed',
    cancelled: 'cancelled',
    expired: 'expired',
};

export function buyerWorkflowState(item: Inquiry): WorkflowState {
    if (buyerHasNoSuppliers(item)) return 'no_suppliers_found';
    return item.workflow_state || buyerFallback[item.status] || 'closed';
}

export function buyerHasNoSuppliers(item: Inquiry): boolean {
    const metadata = item.metadata_json || {};
    return item.workflow_state === 'no_suppliers_found'
        || metadata.routing_outcome === 'no_suppliers_found'
        || metadata.no_suppliers_found === true;
}

export function supplierWorkflowState(item: Inquiry): WorkflowState {
    if (item.workflow_state) return item.workflow_state;
    if (item.status === 'supplier_selected') {
        return item.supplier_outcome === 'won' ? 'won' : 'closed';
    }
    if (['closed', 'cancelled', 'expired'].includes(item.status)) return 'closed';
    if (item.route_status === 'replied') return 'quote_submitted';
    if (item.route_status === 'sent' && item.can_quote !== false) return 'response_needed';
    return 'closed';
}

export function workflowLabel(item: Inquiry): string {
    if (buyerHasNoSuppliers(item)) return 'No supplier found';
    if (item.workflow_label) return item.workflow_label;
    const state = item.route_id || item.route_status ? supplierWorkflowState(item) : buyerWorkflowState(item);
    return ({
        needs_details: 'Needs details',
        team_review: 'Yaar team review',
        ready_to_send: 'Ready to send',
        matching: 'Finding quotes',
        no_suppliers_found: 'No supplier found',
        quotes_ready: 'Quotes ready',
        confirmed: 'Supplier confirmed',
        response_needed: 'Response needed',
        quote_submitted: 'Quote submitted',
        won: 'Won',
        closed: 'Closed',
        cancelled: 'Cancelled',
        expired: 'Expired',
    } satisfies Partial<Record<WorkflowState, string>>)[state] || 'In progress';
}

export function workflowTone(item: Inquiry): WorkflowTone {
    if (buyerHasNoSuppliers(item)) return 'action';
    if (item.workflow_tone) return item.workflow_tone;
    const state = item.route_id || item.route_status ? supplierWorkflowState(item) : buyerWorkflowState(item);
    if (['needs_details', 'ready_to_send', 'response_needed', 'no_suppliers_found'].includes(state)) return 'action';
    if (['team_review', 'matching', 'quote_submitted'].includes(state)) return 'routing';
    if (['quotes_ready', 'won'].includes(state)) return 'ready';
    if (state === 'confirmed') return 'locked';
    if (['cancelled', 'expired'].includes(state)) return 'blocked';
    return 'muted';
}
