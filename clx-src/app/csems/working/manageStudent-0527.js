/************************************************
 * @파일명 : itgcm10031.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 12:25:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

var maStepGrpId = ["grpInsert", "grpPlan","grpExcute","grpEnd","grpAfter"];   
var maStepGrpId2 = ["grpInsert", "grpPlan","grpExcute", "grpPerformance","grpEnd","grpAfter"];   //grpPerformance

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    var dsList3 = app.lookup("dsList3");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            var voRowData = dsList3.getRowData(0);
            //app.lookup("dmParam3").build(voRowData);            
            util.Control.redraw(app, "grp12");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * step 변경과 step에 따른 아코디언 visible 처리
 * @param {Number} pnStep step
 * @param {Boolean} pbReadOnly readOnly
 */
function setStepAcdAttr(pnStep, pbReadOnly) {
    var vcStepProg = app.lookup("cmnStepProgress");
    var vbReadOnly = pbReadOnly != null ? pbReadOnly : true;
    
    var vcGrpData = app.lookup("grpData");
    var vsAcdId = "acdStep" + pnStep;
    
    vcGrpData.getChildren().forEach(function(ctrl) {
        if (ctrl instanceof cpr.controls.Accordion) {
            if (ctrl.id == vsAcdId) {
                ctrl.visible = true;                
            } else {
                ctrl.visible = false;                
            }
            
            ctrl.readOnly = pbReadOnly;
        }
    });
    
    vcStepProg.step = pnStep;
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
        app.lookup("ds3").clearFilter();
        app.lookup("dsFamInfo").clearFilter();
        app.lookup("dsList17").clearFilter();
        
        msCrudType = "READ";
    } else {
        
        if (psType == "CREATE") {
            app.lookup("dmDefInfo").clear();
            // 임시 데이터셋 클리어
            app.lookup("ds3").setFilter("column1 == '" + "1" +"'");
            app.lookup("dsFamInfo").setFilter("column1 == '" + "1" +"'");
            app.lookup("dsList17").setFilter("column1 == '" + "1" +"'");
            
            msCrudType = "CREATE";
            
        } else if (psType == "UPDATE") {            
            msCrudType = "UPDATE";
        }
                
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    }
    
    util.Control.redraw(app, "grpData");
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmDefInfo").build(e.newValue);
    }
    
}

/*
 * 사용자 정의 컨트롤에서 stepItem-click 이벤트 발생 시 호출.
 * 스텝 아이템 클릭 이벤트
 */
function onCmniconstepprogress1StepItemClick( /* cpr.events.CAppEvent */ e) {
    /**
     * @type udc.cmn.cmnStepProgress
     */
    var cmnStepProgress = e.control;
    var vsBeforeStepIdx = cmnStepProgress.step;
    var vsBeforeStepInfo = cmnStepProgress.getStepInfo(vsBeforeStepIdx);
    var vsBeforeStepVal = vsBeforeStepInfo["stepValue"];
    
    var vnNextStepIdx = e.userData["stepIndex"];
    var vsNextStepVal = e.userData["stepValue"];
    
    if (vsBeforeStepIdx != vnNextStepIdx) {
        // 저장 동작중이라면 confirm, 추후 각 컨텐츠 유효성 체크 필요
        if (msCrudType != "READ") {
            
            util.Msg.confirm(app, "CRM-M003", vsBeforeStepVal + "단계", function() {
                setDtlCrud("READ");
                setStepAcdAttr(vnNextStepIdx);
            }, function() {
                return false;
            });
        } else {
            setStepAcdAttr(vnNextStepIdx);
        }
    }
    
    // 2022-04-13 YOO.CHI.HUN 
    
    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값
    
    
    
    // 145 학교밖청소년지원센터 (현재 접속 업무단 코드 )
    if (vsSysCode == 145) {
        
        maStepGrpId2.forEach(function(grpId, idx) {
            
            if (vnNextStepIdx == (idx + 1)) { // step 컴포넌트 첫번째 스탭idx == 1
                util.Control.setVisible(app, true, grpId);
            } else {
                util.Control.setVisible(app, false, grpId);
            }
            
        });
        
    } else {
        
        maStepGrpId.forEach(function(grpId, idx) {
            
            if (vnNextStepIdx == (idx + 1)) { // step 컴포넌트 첫번째 스탭idx == 1
                util.Control.setVisible(app, true, grpId);
            } else {
                util.Control.setVisible(app, false, grpId);
            }
            
        });
        
    }
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd12SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grd12 = e.control;
    var vnRowIdx = util.Grid.getIndex(app, "grd12");
    var voColData = util.Grid.getCellValue(app, "grd12", "column15", vnRowIdx); //
    app.lookup("dsList11").setFilter("column9 == '" + voColData + "'");
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd10SelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.Grid
     */
    var grd10 = e.control;
    var vnRowIdx = util.Grid.getIndex(app, "grd10");
    var voColData = util.Grid.getCellValue(app, "grd10", "column15", vnRowIdx); //
    app.lookup("dsList09").setFilter("column1 == '" + voColData + "'");
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb6Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb6 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_099", "접수대상자 목록", 440, 540, function(e) {
        
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        console.log(voReturnVal);
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "sipb6", voReturnVal["column1"]);
            util.Control.setValue(app, "opt85", voReturnVal["column7"]);
            
        }
        
    });
}

/*
 * "사례회의" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_003", "사례회의", 940, 760, function() {
        
    });
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(/* cpr.events.CMouseEvent */ e){
        
    setDtlCrud("UPDATE");
}


/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(/* cpr.events.CMouseEvent */ e){
        
    setDtlCrud("READ");
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb2 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_099", "개인정보", 440, 540, function() {
        
    });
    
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb2 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_098", "개인정보", 550, 540, function() {
        
    });
    
    
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb7 = e.control;
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_007", "학교기본정보", 440, 550, function(e) {
        
    });
}


/*
 * "원스크린" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {
        
    });
    
}


/*
 * "원스크린" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {
        
    });
    
    
}


/*
 * "사례회의" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_003", "사례회의", 940, 760, function() {
        
    });
    
}


/*
 * "수정" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate2 = e.control;
    
        setDtlCrud("UPDATE");
}


/*
 * "취소" 버튼(btnRestore2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestore2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore2 = e.control;
    
        setDtlCrud("READ");
}


/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Button
//     */
//    var btnSave = e.control;
//    var step = app.lookup("cmnStepProgress").step;
//    
//    if(step == 4){
//        var val  = app.lookup("grd14").getSelectedRow().getValue("column19");
//        
//        if(val == "N"){
//            util.Msg.confirm(app, "사후관리 미선택시 대상자의 사례관리가 종결 됩니다.", null, function() {
//                util.Msg.alert(app, "저장 되었습니다.");
//                setDtlCrud("READ");
//            });
//        } else {
//            util.Msg.alert(app, "저장 되었습니다.");
//            setDtlCrud("READ");
//        }
//    } else {
//        util.Msg.alert(app, "저장 되었습니다.");
//        setDtlCrud("READ");
//    }
util.Msg.alert(app, "저장 되었습니다.");
        setDtlCrud("READ");
    
}


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    //사용자 권한 시스템
    var userInfo = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
    
//    console.log(userInfo);  로그인 정보
    
    
    var voMainAppIns = app.getRootAppInstance();
    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value; // 부모 컨터를 값
    
//    console.log(vsSysCode);
    
    var vcEmbDefInfo = app.lookup("embapp1");
    var vcEmbDefInfo2 = app.lookup("embapp2");
    var vcEmbDefInfo3 = app.lookup("embapp3");
    var vsAppId = null;
    var vsAppId2 = null;
    var vsAppId3 = null;
    
//   console.log(vsSysCode);
    if (vsSysCode != 128 && vsSysCode != 145 && vsSysCode != 148 && vsSysCode != 151 && vsSysCode != 152 && vsSysCode != 150 && vsSysCode != 146) {
        vcEmbDefInfo.visible = false;
        return false;
    }
    
    // cys-net 128, 학교밖청소년지원센터 145, 청소년회복지원시설 148 
    //청소년 상담복지센터
    if (vsSysCode == 128) {
        // 하나의 화면을 각 임베디드 앱에 삽입하기 위한 테스트 작업입니다. 실제 로드는 화면에 따라 한번만 실행되면 됩니다.
        // 시스템 업무에 따른 각 화면의 appUrl을 삽입하여 적용합니다.
        vsAppId = "app/itgcm/cas/unitDetail/cysns_case_form";
        vsAppId2 = "app/itgcm/cas/unitDetail/cysns_end_form";
    
    } else if (vsSysCode == 150) {
//        vsAppId = "app/itgcm/cas/unitDetail/cysns_case_form";
        vsAppId = "app/csems/embApps/csems_end_form";
        vsAppId2 = "app/csems/embApps/csems_end_form";
        
    // 학교밖 청소년 지원센터    
    } else if (vsSysCode == 145) {
        //vsAppId = "app/itgcm/cas/itgcm10031_1sEmb2";
        app.lookup("cmnStepProgress").values = "1차 서류,계획(2건),실행(2건),성과관리(1건),종결(1건),사후관리(1건)";
        //var grpPerformance = app.lookup("grpPerformance");
    
    // 청소년 쉼터
    }else if (vsSysCode == 146) {
        vsAppId = "app/itgcm/cas/unitDetail/subms_Untitled"; // 등록
        vsAppId2 = "app/itgcm/cas/unitDetail/subms_Untitled2"; // 종결
    
    // 청소년 회복지원시설
    }else if (vsSysCode == 148){
        vsAppId = "app/itgcm/cas/unitDetail/pubms_form";
    }
    //이주배경
     else if (vsSysCode == 151){
//         console.log(vsSysCode);
        vsAppId = "app/subms/casetrprmng/bomgtInfo";    // 등록      
        vsAppId2 = "app/itgcm/cas/unitDetail/complHistb2"; //종결
        vsAppId3 = "app/itgcm/cas/unitDetail/complHistb"; //실행  
    }
    //내일이룸
    else if (vsSysCode == 152){
//        console.log(vsSysCode);
//        vsAppId = "app/subms/casetrprmng/complHistb"; 
        vsAppId2 = "app/itgcm/cas/unitDetail/complHistb4"; //종결
        vsAppId3 = "app/itgcm/cas/unitDetail/complHistb3"; //실행  
    }
    
    if (!ValueUtil.isNull(vsAppId)) {
        
       vcEmbDefInfo.visible = true;
        
        cpr.core.App.load(vsAppId, function(loadedApp) {
            if (loadedApp) {
                vcEmbDefInfo.app = loadedApp;
            }
        });
        }
        
    // 추가 2022-04-12    
     if (! ValueUtil.isNull(vsAppId2)){
        
        vcEmbDefInfo2.visible = true;
        
        cpr.core.App.load(vsAppId2, function(loadedApp){
        	if(loadedApp){
        	    vcEmbDefInfo2.app = loadedApp;
        	}
        });
    }
    
    if (! ValueUtil.isNull(vsAppId3)){
        
        vcEmbDefInfo3.visible = true;
        
        cpr.core.App.load(vsAppId3, function(loadedApp){
            if(loadedApp){
                vcEmbDefInfo3.app = loadedApp;
            }
        });
    }
    
    }
    
    

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb11SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb11 = e.control;
    
     /* 2022-03-21 YOO-CHI-HUN */
    
    /*
     * 1. 재학여부 졸업인 경우는 학년선택 없음
     * 2. 재학여부 중퇴, 재학중인 경우 중퇴는 중퇴해당학년 재학은 재학학년 입력 
     *  - 대학원은 중퇴 학년 선택 없음
     */
    
    // 졸업
    if (cmb11.value == "value3"){
        
        util.Control.reset(app, "cmb12");
        util.Control.setEnable(app, false, "cmb12");
        util.Control.setEnable(app, true, "dti4");
        
    
    // 중퇴 (중퇴일경우도 학년 입력) 
    }else if (cmb11.value == "value2") {
        
        util.Control.reset(app, "cmb12");
        util.Control.setEnable(app, true, "cmb12");
        util.Control.setEnable(app, true, "dti4");
        
    // 재학 ( 중퇴(졸업)일자 미입력)
    }else {
        util.Control.reset(app, ["dti4","cmb12"]);
        util.Control.setEnable(app, true, "cmb12");
        util.Control.setEnable(app, false, "dti4");
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb4 = e.control;
    
    // 학업중단일경우
    if (cmb4.value == "value4"){
        
        util.Control.setEnable(app, true, ["cmb5","cmb3"]);
    
    }else {
        
        util.Control.reset(app, "cmb5");
        util.Control.reset(app, "cmb3");
        util.Control.setEnable(app, false, ["cmb5","cmb3"]);
    }
    
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb5 = e.control;
    
    
    var voDsData01 = app.lookup("dsList23");
    
    if (cmb5.value == "value1"){
        
        voDsData01.setFilter("Number(value) >= '" + 9 + "'");
        
        
    }

}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var sipb3 = e.control;
    
        /* 2022-03-21 YOO-CHI-HUN */    
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_007", "학교기본정보", 440, 540, function(e){
        
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        console.log(voReturnVal);
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "sipb3", voReturnVal["column3"]); 
            util.Control.setValue(app, "cmb1", voReturnVal["column1"]); // 학력상태 변경
            
            
            if (voReturnVal["column1"] == "value6" ){
                
                util.Control.setEnable(app, false, "cmb12");
            }
        }
        
    });
    
    
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange2(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb5 = e.control;
    
    /* 2022-03-21 YOO-CHI-HUN */  
    
    /*
     * 1. 학업중단사유 
     * - 개인 · 가족    value1    1~9  
        학업/진로   value2         10~16
        친구/교사   value3        17~20
        학교환경    value4         21~25
        기타  value5       
     */
    
    
    var cmb3 = app.lookup("cmb3");
    var dsLisst23 = app.lookup("dsList23");
    
    if (cmb5.value == "value1"){
        
        dsLisst23.setFilter("value <= '" + 9 + "'");
    
    }else if(cmb5.value == "value2"){
        
        dsLisst23.setFilter("value >= '" + 10 + "' && value <='" + 16 + "'");
        
    }else if(cmb5.value == "value3"){
        
        dsLisst23.setFilter("value >= '" + 17 + "' && value <='" + 20 + "'");
        
    }else if(cmb5.value == "value4"){
        
        dsLisst23.setFilter("value >= '" + 21 + "' && value <='" + 25 + "'");
        
    }else if(cmb5.value == "value5"){
        
        dsLisst23.setFilter("value >= '" + 26 + "'");
        util.Control.setValue(app, "cmb3", "26");
    }
    
    // 학업중단 상세 초기화
    util.Control.reset(app, "cmb3");    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb7SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb7 = e.control;
    
    
        /* 2022-03-21 YOO-CHI-HUN */ 
        
    /*
     * 취업   value1      
       취업준비    value2      
       미취업 value3      
     * 
     * 
     * 1. 취업일경우 직업분류 선택 및 취업기관명 텍스트(input)입력
     * 2. 취업준비 or 미취업인경우 직업 및 기관명 입력 없음
     */
    
    var cmb8 = app.lookup("cmb8");
    
    
    // 1. 취업인 경우 
    if (cmb7.value == "value1"){
        
        util.Control.reset(app, ["cmb8","ipb9"]);
        util.Control.setEnable(app, "true", ["cmb8","ipb9"]);
    
    // 2. 취업준비, 미취업인경우 
    }else {
        
        util.Control.reset(app, ["cmb8","ipb9"]);
        util.Control.setEnable(app, false, ["cmb8","ipb9"]);
        
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb23SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb23 = e.control;
    
            /* 2022-03-21 YOO-CHI-HUN */     
        
        /*
         * 지원서비스 분류
         *  1   상담․심리, 정신건강 지원
            2   건강(의료)지원
            3   주거지원
            4   보호지원
            5   기초생활지원
            6   돌봄․양육 지원
            7   교육 및 학업 지원
            8   자립 및 취·창업
            9   법률 및 권익보장 지원
            10  안전 지원
            11  문화 및 여가지원
            12  경제지원(현금중심)

         *  각 지원서비스 대분류에 따라 하위 지원서비스 소분류 필터링 ( 대분류에 따라 최대 하위 4depth까지 있음)
         * 
         */
        
        var serviceNo = [1,2,3,4,5,6,7,8,9,10,11,12];
                
        // 각 depth별 dataSet
        var voData01 = app.lookup("dsList19");
        var voData02 = app.lookup("dsList20");
        var voData03 = app.lookup("dsList24");
        var voData04 = app.lookup("dsList25");
        
        serviceNo.forEach(function(serviceNo, idx){
            
            // 1. 현재 선택된 콤보박스의 유효값과 비교한다.
            if (cmb23.value == serviceNo){
                
                // 2. 비교값이 일치하면 현재 유효값으로 필터링 처리한다. (각 하위 콤보박스 값 리셋)
                util.Control.reset(app, ["cmb24","cmb36","cmb37"]);
               // util.Control.setEnable(app, true, ["cmb24","cmb36","cmb37"]);
               voData02.setFilter("GCD == '" + serviceNo + "'");
                
                // 3. 추가 depth 있는 하위 필터링 - 하위 콤보박스에서 처리
                
                // 4. 하위콤보박스 readOnly true
                util.Control.setReadOnly(app, false, "grpPerformance");
                
            }
        });
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb24SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb24 = e.control;
    
       /* 2022-03-21 YOO-CHI-HUN */ 
    
        // 각 depth별 dataSet
        var voData01 = app.lookup("dsList19");
        var voData02 = app.lookup("dsList20");
        var voData03 = app.lookup("dsList24");
        var voData04 = app.lookup("dsList25");
        
        
    console.log( cmb24.value );
        
        
    // 서비스소분류     
    if  ( cmb24.value >= 11 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD <= '" + 3 + "'");
        
    }else if ( cmb24.value == 16 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 4 + "' && SCD <= '" + 7 + "'");
        
    }else if ( cmb24.value == 30 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 8 + "' && SCD <= '" + 9 + "'");
        
    }else if ( cmb24.value == 33 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 10 + "' && SCD <= '" + 13 + "'");
        
    }else if ( cmb24.value == 46 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 14 + "' && SCD <= '" + 22 + "'");
        
    }else if ( cmb24.value == 58 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 23 + "' && SCD <= '" + 30 + "'");
        
    }else if ( cmb24.value == 66 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 31 + "' && SCD <= '" + 37 + "'");
        
    }else if ( cmb24.value == 92 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 38 + "' && SCD <= '" + 39 + "'");
        
    }else if ( cmb24.value == 94 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 40 + "' && SCD <= '" + 43 + "'");
        
    }else if ( cmb24.value == 98 ){
        
        util.Control.setEnable(app, true, "cmb36");
        voData03.setFilter("SCD >= '" + 44 + "' && SCD <= '" + 45 + "'");
        
        // 100 102 104 106 107 생
    }else{
        
        voData03.clearFilter();
        util.Control.reset(app, false, "cmb36");
        util.Control.setEnable(app, false, "cmb36");
    }
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb36SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb36 = e.control;
    
   /* 2022-03-21 YOO-CHI-HUN */ 
    
    //var cmb37 = app.lookup("cmb37");
    
    var voData04 = app.lookup("dsList25");
    
    
    if  (cmb36.value ==  23){
        
        voData04.setFilter("CD <='" + 4 + "'");
        util.Control.setEnable(app, true, "cmb37");
    
    }else if(cmb36.value == 30){
        
        voData04.setFilter("CD >='" + 5 + "' && CD <= '" + 8 + "'");
        util.Control.setEnable(app, true, "cmb37");
        
    }else {
        
        util.Control.setEnable(app, false, "cmb37");
        
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb32SelectionChange2(e){
   
    var cmb32 = e.control;
    
                    
   /* 2022-03-22 YOO-CHI-HUN */
   
   /*
    * 문제상태대분류
    * 문제상태중분류
    * 문제상태소분류
    * 문제원인대분류
    * 문제원인소분류
    * 문제원인상세
    * 
    */     
   
   // 문제상태대분류 코드
   var mGcdCode = [1,2,3,4,5,6,7,8,9,10,11,12];  
   
   // 문제상태 중분류 dataSet
   var voDsMcd02 = app.lookup("dsMonjae02");
   
   mGcdCode.forEach(function(gcdCode, idx){
       
       //1. 각 GCD(대분류 코드 선택)시 중분류 각 코드 필터링
       if (cmb32.value == gcdCode){
           
           // 중분류 필터링
           voDsMcd02.setFilter("GCD == '" + gcdCode + "'");
           // 하위 분류 redOnly 해제
           util.Control.setReadOnly(app, true, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
           // 문제원인 값 초기화
           util.Control.reset(app, "ipb1");
           
           // 이주배경청소년은 대분류 하위 없음
           switch(gcdCode){
               
               case 3 :
                    util.Control.setEnable(app, false, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
                    util.Control.reset(app, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
                    break;
               default :
                    util.Control.setEnable(app, true, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
                    util.Control.reset(app, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
                    break;     
           }
       
       // 일치 없으면 
       }else {
           // 하위 분류 redOnly 
           util.Control.setReadOnly(app, false, ["cmb33","cmb34","cmb35","cmb38","ipb1"]);
           // 문제원인 값 초기화
           //util.Control.reset(app, "ipb1");
           
       }
       
   });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb33SelectionChange(e){
    var cmb33 = e.control;
    
       /* 2022-03-22 YOO-CHI-HUN */    
   
   // 문제상태 중분류 dataSet
   var voDsMcd02 = app.lookup("dsMonjae03");
   // 문제상태 중분류 코드
   var voDsMcd = voDsMcd02.getColumn("MCD").getColumnData();
   
   // 문제상태 소분류 dataSet
   var voDsScd03 = app.lookup("dsMonjae03");
   
   voDsMcd.forEach(function(mcdCode, idx){
   console.log(mcdCode);
   	
   	    if (cmb33.value == mcdCode){
   	        
   	        // 소분류 필터링
   	        voDsScd03.setFilter("MCD == '" + mcdCode + "'");
   	       // 문제원인 값 초기화
           util.Control.reset(app, "ipb1");
   	    }
   });
   
    
}

/*
 * "개인정보" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e){
    var btn3 = e.control;
    util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/PersonalInfoManage", "개인정보관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput1Search2(e){
    var comsearchinput1 = e.control;
    
    
//        /* 2022-04-06 YOO-CHI-HUN */  
//    
//    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_002", "가족정보", 440, 540, function(e){
//        
//        var dialog = e.control;
//       
//        var voReturnVal = dialog.returnValue;  
//        
//        console.log(voReturnVal);
//        
//        
//        /*
//         * 성명
//         * 가족관계
//         * 생년월일
//         * 연령
//         * 동거여부
//         * 학력구분
//         * 직업분류구분
//         * 성별
//         * 연락처
//         * 주소
//         * 이메일
//         */
//        util.Grid.setCellValue(app, "grd4", "column1", voReturnVal["column1"]);
//        util.Grid.setCellValue(app, "grd4", "column2", voReturnVal["column2"]);
//        util.Grid.setCellValue(app, "grd4", "column3", voReturnVal["column3"]);
//        util.Grid.setCellValue(app, "grd4", "column4", voReturnVal["column4"]);
//        util.Grid.setCellValue(app, "grd4", "column5", voReturnVal["column5"]);
//        util.Grid.setCellValue(app, "grd4", "column6", voReturnVal["column6"]);
//        util.Grid.setCellValue(app, "grd4", "column7", voReturnVal["column7"]);
//        util.Grid.setCellValue(app, "grd4", "column8", voReturnVal["column8"]);
//        util.Grid.setCellValue(app, "grd4", "column9", voReturnVal["column9"]);
//        util.Grid.setCellValue(app, "grd4", "column10", voReturnVal["column10"]);
//        util.Grid.setCellValue(app, "grd4", "column11", voReturnVal["column11"]);
//        
//    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput2Search(e){
    var comsearchinput2 = e.control;
    
    /* 2022-04-06 YOO-CHI-HUN */    
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1200, 400, function(e){
        
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        console.log(voReturnVal);
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            // util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
            util.Control.setValue(app, "comsearchinput2", voReturnVal["PVSN_RESRCE_NM"]);
            
        }
        
    });
    
}

/*
 * "개인정보" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
     util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/PersonalInfoManage", "개인정보관리", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
    
    
}

/*
 * "원스크린" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {
        
    });
    
}

/*
 * "사례회의" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
        util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_003", "사례회의", 940, 760, function() {
        
    });
}

/*
 * "가족구성정보" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린 가족정보", 1200, 760, function() {
        
    });
    
}

/*
 * "서류 작성" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/applyEntrance", "참가신청서", 1400, 860, function(){
    });
    
}

/*
 * "동의서 보기" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn11 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/agreement", "참가자 동의서", 940, 760, function(){
    });
}

/*
 * "설문지 보기" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn12 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeStudent", "사전설문지(청소년 작성)", 940, 760, function(){
    });
}

/*
 * "설문지 보기" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn13 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeProtector", "사전설문지(보호자 작성)", 940, 760, function(){
    });
}

/*
 * "검사지 작성" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e){
    var btn15 = e.control;
    util.Dialog.open(app, "app/csems/survey/csems_sc_cli_35", "문장완성검사 (SCT)", 940, 760, function(){
    });
}

/*
 * "검사지 답안 작성" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    util.Dialog.open(app, "app/csems/survey/csems_sc_cli_36", "인성검사", 940, 760, function(){
    });
}

/*
 * "첨부파일 관리" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn14 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/papersEtc", "작성서류 및 기타서류 첨부", 940, 760, function(){
    });
}
