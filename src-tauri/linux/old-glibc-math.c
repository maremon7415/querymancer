// glibc 2.44 gave sinh and cosh a new version. Linked with -Wl,--wrap=sinh,--wrap=cosh, this keeps the old one,
// so a program built on a new system still starts on Ubuntu 24.04 and Debian 13 (x86_64 only).
__asm__(".symver old_sinh,sinh@GLIBC_2.2.5");
__asm__(".symver old_cosh,cosh@GLIBC_2.2.5");
double old_sinh(double);
double old_cosh(double);
double __wrap_sinh(double x) { return old_sinh(x); }
double __wrap_cosh(double x) { return old_cosh(x); }
