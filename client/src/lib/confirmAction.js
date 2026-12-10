import Swal from "sweetalert2";

const confirmAction = async ({
  title,
  text,
  confirmText = "Confirm",
}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",

    showCancelButton: true,

    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",

    confirmButtonColor: "#15803D",
    cancelButtonColor: "#30363D",

    background: "#161B22",
    color: "#F0F6FC",

    backdrop: "rgba(0, 0, 0, 0.65)",

    reverseButtons: true,
    focusCancel: true,
  });

  return result.isConfirmed;
};

export default confirmAction;