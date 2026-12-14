# Ticket — Leave Approval

- **Feature code:** LA
- **App:** employee-self-service-app (`/self-service`)
- **Priority:** TBD
- **Depends on:** leave-request (LR)

## What I want
Approvers can see pending leave requests, and approve or reject them with a comment.

## To decide before spec
- [ ] Approval chain: single approver or multi-level (manager → HR)?
- [ ] How approvers are determined (department head, reviewer list, role)?
- [ ] Delegation when approver is absent?
- [ ] Bulk approve?

## References
- Similar pattern in training app: `/training/approve` ← `GET /v1/trainings/pending-approve`
