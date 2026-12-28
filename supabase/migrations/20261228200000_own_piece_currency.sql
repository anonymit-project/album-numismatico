-- D-061: moneda de las piezas propias, para sumarlas al valor de la colección. Opcional.
ALTER TABLE public.user_own_piece
  ADD COLUMN currency_code text CHECK (currency_code ~ '^[A-Z]{3}$');
