/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        
        if(pbSuccess) {
            
             //첨부 파일 조회
            app.lookup("cmnsinglefileupload").getFiles();
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }                

            setPtcptnSe(app.lookup("dsList").getValue(0, "SPRT_ORGNZT_PTCPTN_SE_CD"));
        
            app.lookup("grpData").redraw();
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpInfo", "MSG")) return false;

    var dsList = app.lookup("dsList");
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (dsList.getValue(0, "SPRT_ORGNZT_PTCPTN_SE_CD") == "2") {
        if (!util.FreeForm.isModified(app, "grpInst", "MSG")) return false;
        if (!util.FreeForm.isModified(app, "grpInstCncls", "MSG")) return false;
    } else {
        if (!util.FreeForm.isModified(app, "grpIndv", "MSG")) return false;
        if (!util.FreeForm.isModified(app, "grpIndvCncls", "MSG")) return false;
    }

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpInfo")) return false;

    if (dsList.getValue(0, "SPRT_ORGNZT_PTCPTN_SE_CD") == "2") {
        if (!util.validate(app, "grpInst")) return false;
        if (!util.validate(app, "grpInstCncls")) return false;
    } else {
        if (!util.validate(app, "grpIndv")) return false;
        if (!util.validate(app, "grpIndvCncls")) return false;
    }

    if (!ValueUtil.isNull(dsList.getValue(0, "LINK_CNCLS_END_YMD"))) {
        if (dsList.getValue(0, "LINK_CNCLS_BGNG_YMD") > dsList.getValue(0, "LINK_CNCLS_END_YMD")) {
            util.Msg.alert(app, "시작일자가 종료일자보다 클수가 없습니다.", null, function() {
                app.lookup("dtiLinkBgngYmd").focus();
            });
            return false;
        }
    }

    if (dsList.getValue(0, "SPRT_ORGNZT_PTCPTN_SE_CD") == "1") {
        dsList.setValue(0, "CMIT_MFCMM_ENTRST_YN", "N");
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        app.lookup("dsList").addRowData({
                //CMIT_SE_CD : "1"
        });
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
        util.Control.setEnable(app, true, ["btnFile", "btnInstSearch"]);  //찾아보기 연계자원검색
        util.DataMap.setValue(app, "dsList", "ESNTL_LINK_MNG_NO", ""); //필수기관관리번호

    } else if(psType == "READ"){
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, true, "grpData");

        util.Control.setEnable(app, false, ["btnFile", "btnInstSearch"]);
    } else if(psType == "UPDATE") {
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, false, "grpData");
    
        util.Control.setEnable(app, true, ["btnFile", "btnInstSearch"]);

        var cmbInstSe = app.lookup("cmbInstSe");
        cmbInstSe.focus();
    
        var dsOgdpInst = app.lookup("dsOgdpInst");
        dsOgdpInst.clearFilter();
        var cmbInstSe = app.lookup("cmbInstSe");
        var filterValue = "0" + cmbInstSe.value;
        dsOgdpInst.setFilter("CMMNS_CD_VALUE ^= '" + filterValue + "'");     
    }
}


/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setPtcptnSe(psType){

    if(psType == "1") {
        util.Control.setVisible(app, false,  ["grpCont2", "grpCont4"]);
        util.Control.setVisible(app, true,  ["grpCont3", "grpCont5"]);
    } else {
        util.Control.setVisible(app, true,  ["grpCont2", "grpCont4"]);
        util.Control.setVisible(app, false,  ["grpCont3", "grpCont5"]);
    }
}


/**
 * Primary key 값  구하기
 * @param 
 */
function doKey(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subKey", function(pbSuccess){
        if(pbSuccess) {
            
            var esntlLinkMngNo = util.DataMap.getValue(app, 'dmKey', "ESNTL_LINK_MNG_NO");
            
            util.DataSet.setValue(app, "dsList", 0, "ESNTL_LINK_MNG_NO", esntlLinkMngNo);
            util.DataMap.setValue(app, "dmListParam", "ESNTL_LINK_MNG_NO", esntlLinkMngNo);
                        
            util.Control.redraw(app, "grpData");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnDtlSave", "btnDtlRevise", "btnDtlDelete");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    
    app.lookup("dsList").clearData();
    
    if (voInitValue["type"]){
        setCrud(crudType);
    }

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            var instSe = app.lookup("cmbInstSe");  //기관구분
            instSe.value = "";

            var dtlInstSe = app.lookup("cmbDtlInstSe");  //상세기관구분
            dtlInstSe.value = "";

            var dsOgdpInst = app.lookup("dsOgdpInst");
            dsOgdpInst.clearFilter();

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "ESNTL_LINK_MNG_NO", rowData["ESNTL_LINK_MNG_NO"]);
                doList();
            } else {
                dsOgdpInst.setFilter("CMMNS_CD_VALUE == ''");
                doKey();  //key값가져오기 
            }
            
            util.Control.redraw(app, "grpData");
            
            var cmbInstSe = app.lookup("cmbInstSe");
            cmbInstSe.focus();
            
            // 조회 버튼 클릭                       
//           util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbInstSeSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbInstSe = e.control;
    
    var dsOgdpInst = app.lookup("dsOgdpInst");
    dsOgdpInst.clearFilter();
    app.lookup("rdbPtcptnSe").value = "";
    app.lookup("cmbDtlInstSe").value = "";
    
    if (!ValueUtil.isNull(cmbInstSe.value)) {
       var filterValue = "0" + cmbInstSe.value;
       dsOgdpInst.setFilter("CMMNS_CD_VALUE ^= '" + filterValue + "'");     
    } else {
       dsOgdpInst.setFilter("CMMNS_CD_VALUE == ''");     
    }
    
    if (cmbInstSe.value == "3") {
        util.Control.setEnable(app, true, ["rdbPtcptnSe"]);  //참여구분
    } else {
        util.Control.setEnable(app, false, ["rdbPtcptnSe"]);  //참여구분
        app.lookup("rdbPtcptnSe").value = "2";
        setPtcptnSe("2");    
    }
    
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;
    
    setCrud("UPDATE");

}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    
    var vcFileUpload = app.lookup("cmnsinglefileupload");
        
    //TODO 변경된 파일처리 구조 개발후 적용 파일 및 데이터 저장
    vcFileUpload.send(doSave);
    
    //doSave();
}

/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlDelete = e.control;
    
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grp1");
                //util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
                app.close();
            }
        });
    }); 
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbPtcptnSeSelectionChange(e){
    var rdbPtcptnSe = e.control;
    
    setPtcptnSe(rdbPtcptnSe.value);
    
}

