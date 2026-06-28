export default (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      console.error('========== API ERROR ==========');
      console.error(err);
      console.error(err.stack);
      next(err);
    });
  };
};
