package com.example.backend.service;

import com.example.backend.dto.FieldOptionRequest;
import com.example.backend.dto.FormStepRequest;
import com.example.backend.dto.GovernmentServiceRequest;
import com.example.backend.dto.GovernmentServiceResponse;
import com.example.backend.dto.ServiceFieldRequestDTO;
import com.example.backend.entity.ServiceFieldType;
import com.example.backend.repository.GovernmentServiceRepository;
import com.example.backend.repository.ServiceVersionRepository;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GovernmentServiceServiceTest {

    @Test
    void createsPublishedVersionWithOrderedStepsAndOptions() {
        GovernmentServiceRepository serviceRepository = mock(GovernmentServiceRepository.class);
        ServiceVersionRepository versionRepository = mock(ServiceVersionRepository.class);
        when(serviceRepository.findByNameIgnoreCase(any())).thenReturn(java.util.Optional.empty());
        when(serviceRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        GovernmentServiceService service = new GovernmentServiceService(serviceRepository, versionRepository);
        FormStepRequest personalStep = new FormStepRequest(
            "Personal", null, 1,
            List.of(field("full_name", ServiceFieldType.TEXT, 1, null)));
        FormStepRequest typeStep = new FormStepRequest(
            "Type", null, 2,
            List.of(field("service_type", ServiceFieldType.SELECT, 1,
                List.of(new FieldOptionRequest("Express", "EXPRESS", 1)))));
        GovernmentServiceResponse response = service.createService(
            requestWithSteps(List.of(personalStep, typeStep)));

        assertEquals(1, response.getVersionNumber());
        assertEquals("PUBLISHED", response.getVersionStatus().name());
        assertEquals(2, response.getSteps().size());
        assertEquals("EXPRESS", response.getSteps().get(1).fields().get(0).getOptions().get(0).value());
    }

    @Test
    void rejectsDuplicateFieldKeys() {
        GovernmentServiceRepository serviceRepository = mock(GovernmentServiceRepository.class);
        ServiceVersionRepository versionRepository = mock(ServiceVersionRepository.class);
        when(serviceRepository.findByNameIgnoreCase(any())).thenReturn(java.util.Optional.empty());

        GovernmentServiceService service = new GovernmentServiceService(serviceRepository, versionRepository);
        List<FormStepRequest> steps = List.of(new FormStepRequest("Details", null, 1, List.of(
                field("same_key", ServiceFieldType.TEXT, 1, null),
                field("same_key", ServiceFieldType.TEXT, 2, null))));

        assertThrows(IllegalArgumentException.class,
                () -> service.createService(requestWithSteps(steps)));
    }

    private static ServiceFieldRequestDTO field(
            String key,
            ServiceFieldType type,
            int order,
            List<FieldOptionRequest> options) {
        ServiceFieldRequestDTO field = new ServiceFieldRequestDTO();
        field.setFieldName(key);
        field.setFieldKey(key);
        field.setLabel(key);
        field.setFieldType(type);
        field.setRequired(true);
        field.setDisplayOrder(order);
        field.setOptions(options);
        return field;
    }

    private static GovernmentServiceRequest requestWithSteps(List<FormStepRequest> steps) {
        GovernmentServiceRequest request = new GovernmentServiceRequest();
        request.setName("Test service");
        request.setDescription("Test description");
        request.setRequiredDocuments("ID");
        request.setProcessingTime("5 days");
        request.setSteps(steps);
        return request;
    }
}