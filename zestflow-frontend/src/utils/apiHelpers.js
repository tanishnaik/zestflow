export const getData = (response) => response?.data?.data ?? null;

export const getList = (response) => {
  const body = response?.data;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body)) return body;
  return [];
};

export const formatOrderId = (order) => {
  if (!order?._id) return '—';
  return `#${String(order._id).slice(-6).toUpperCase()}`;
};

export const flattenMenu = (grouped) => {
  if (!grouped || typeof grouped !== 'object') return [];
  if (Array.isArray(grouped)) return grouped;
  return Object.values(grouped).flat();
};

export const getRestaurantCuisines = (restaurant) => {
  if (!restaurant) return '';
  if (Array.isArray(restaurant.cuisineCategories) && restaurant.cuisineCategories.length) {
    return restaurant.cuisineCategories.join(', ');
  }
  return restaurant.cuisineType || '';
};

export const ORDER_STATUS_LABELS = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Being Prepared',
  ready_for_pickup: 'Ready for Pickup',
  picked_up: 'Picked Up',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_TRACKING_STEPS = [
  'pending',
  'preparing',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
];
