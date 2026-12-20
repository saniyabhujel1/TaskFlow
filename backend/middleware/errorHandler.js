module.exports = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }

  res.status(500).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected server error occurred.'
        : err.message,
  });
};