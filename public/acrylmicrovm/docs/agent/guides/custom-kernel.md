# Custom kernel (RC)

- Page: https://acryl.dev/acrylmicrovm/docs/guides/custom-kernel
- Source: https://github.com/acryldev/acrylmicrovm/blob/main/docs/guides/custom-kernel.md
- Project: ACRYL microVMs

# Custom kernel (RC)

Custom-kernel boot is a release-candidate feature. It is disabled by default,
is supported only by the local runtime, and may change without the compatibility
guarantees of ACRYL microVMs' stable CLI and Rust API. Its CLI flags are intentionally
omitted from normal help, shell completions, and the stable command reference.

Enable only this capability for the process that creates, starts, or restarts
the box:

```bash
ACRYLMICROVM_EXPERIMENTAL=custom-kernel acrylmicrovm run \
  --kernel /absolute/path/to/vmlinux \
  --kernel-format elf \
  --initramfs /absolute/path/to/initramfs.img \
  --kernel-args "console=ttyS0 panic=-1" \
  alpine:latest
```

`ACRYLMICROVM_EXPERIMENTAL` is a comma-separated allowlist. The CLI reads it once
before operational command dispatch and fails closed on unknown names. Enabling
one feature does not enable any other present or future RC feature.

`--kernel-format` defaults to `auto`. Supported explicit values are `raw`,
`elf`, `pe-gz`, `image-bz2`, `image-gz`, and `image-zstd`; availability is
architecture-dependent. `--initramfs` and `--kernel-args` require `--kernel`.
Boot files are copied into the box before the shim starts.

For the Rust SDK, opt in explicitly when constructing the runtime. The library
does not read `ACRYLMICROVM_EXPERIMENTAL`:

```rust
use acrylmicrovm::experimental::custom_kernel::{self, KernelFormat, KernelOptions};
use acrylmicrovm::experimental::{ExperimentalFeature, RuntimeBuilder};
use acrylmicrovm::{BoxOptions, AcrylMicrovmOptions};

let runtime = RuntimeBuilder::new(AcrylMicrovmOptions::default())
    .enable(ExperimentalFeature::CustomKernel)
    .build()?;

let mut options = BoxOptions::default();
custom_kernel::configure(
    &mut options,
    KernelOptions::new("/absolute/path/to/vmlinux")
        .with_format(KernelFormat::Elf)
        .with_initramfs("/absolute/path/to/initramfs.img")
        .with_command_line("console=ttyS0 panic=-1"),
);

let box_ = runtime.create(options, None).await?;
```

The local runtime checks the opt-in again when it consumes persisted box
configuration. A later CLI `start` or `restart` therefore also needs
`ACRYLMICROVM_EXPERIMENTAL=custom-kernel`; an SDK process must construct its runtime
with the same explicit feature. The REST runtime rejects custom-kernel
configuration even when the opt-in is present.

## C and Go SDKs

The local C constructor `acrylmicrovm_runtime_new_experimental` accepts the same
comma-separated feature names as Rust. Pass `"custom-kernel"`, then set the
absolute file path with `acrylmicrovm_advanced_options_set_kernel_path` and apply
the advanced options with `acrylmicrovm_options_set_advanced`. The original
`acrylmicrovm_runtime_new` constructor enables no experimental features. Neither
constructor reads `ACRYLMICROVM_EXPERIMENTAL`.
Invalid feature-list errors describe the explicit constructor input. A null kernel
path or invalid UTF-8 returns `InvalidArgument` and leaves the previous kernel
option unchanged.

The Go SDK accepts one feature name per `WithExperimentalFeatures` argument;
empty or whitespace-only names, unknown names, embedded commas and NUL bytes
return an error. Calling `WithExperimentalFeatures()` without arguments enables
no experimental features. It wraps these interfaces:

```go
rt, err := acrylmicrovm.NewRuntime(
    acrylmicrovm.WithExperimentalFeatures("custom-kernel"),
)
if err != nil { return err }
defer rt.Close()
advanced, err := acrylmicrovm.NewAdvancedBoxOptions()
if err != nil { return err }
defer advanced.Close()
if err := advanced.SetKernelPath("/opt/acrylmicrovm/kernel.bin"); err != nil {
    return err
}
box, err := rt.Create(ctx, "alpine:3.21", acrylmicrovm.WithAdvancedOptions(advanced))
```

Formats are auto-detected. These bindings currently expose the kernel file
only; Rust/CLI retain their additional initramfs and command-line options.
Reconstructing the runtime to restart a custom-kernel Box requires the same
feature opt-in. Files are staged per Box; changing the source file does not
replace an existing Box's staged kernel. A trusted archive records the source
path, so install that kernel on the destination before import.
