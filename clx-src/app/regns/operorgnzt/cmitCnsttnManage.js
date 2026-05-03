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
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpInfo", "MSG")) return false;
    if (!util.FreeForm.isModified(app, "grpCnsttn", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpInfo")) return false;
    if (!util.validate(app, "grpCnsttn")) return false;
    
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
        app.lookup("grpInst").getLayout().setColumnVisible(1, true);
        app.lookup("dsList").addRowData({
                //CMIT_SE_CD : "1"
        });
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
        util.DataSet.setValue(app, "dsList", 0, "CMIT_CNSTTN_MNG_NO", ""); //위원회구성관리번호
    } else if(psType == "READ"){
        app.lookup("grpInst").getLayout().setColumnVisible(1, false);
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, true, "grpData");
    } else if(psType == "UPDATE"){
        app.lookup("grpInst").getLayout().setColumnVisible(1, true);
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, false, "grpData");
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
            
            var cmitCnsttnMngNo = util.DataMap.getValue(app, 'dmKey', "CMIT_CNSTTN_MNG_NO");
            
            util.DataSet.setValue(app, "dsList", 0, "CMIT_CNSTTN_MNG_NO", cmitCnsttnMngNo);
            util.DataMap.setValue(app, "dmListParam", "CMIT_CNSTTN_MNG_NO", cmitCnsttnMngNo);
                        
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
            
            var cmitJbttl = app.lookup("cmbCmitJbttl");  //위원회직책
            cmitJbttl.value = "";

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "CMIT_CNSTTN_MNG_NO", rowData["CMIT_CNSTTN_MNG_NO"]);
                doList();
            } else {
                doKey();  //key값가져오기 
            }
            
            util.Control.redraw(app, "grpData");
            var rdbCmitSe = app.lookup("rdbCmitSe");
            rdbCmitSe.focus();
            
        
        }
    });
}

/*
 * "연계기관검색" 버튼(btnInstSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInstSearchClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnInstSearch = e.control;
    
    var initValue = {
        data : app.lookup("cmbInstSe").value,
    };
    
    
    util.Dialog.open(app, "app/regns/common/popup/linkInstPopup", "연계기관목록 조회", 940, 760, function(e) {
    
        var dialog = e.control;
       
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            //기관구분, 상세기관구분, 기관명
            util.DataSet.setValue(app, "dsList", 0, "ESNTL_LINK_INST_SE_CD", voReturnVal["ESNTL_LINK_INST_SE_CD"]); //기관구분
            util.DataSet.setValue(app, "dsList", 0, "OGDP_INST_DTL_SE_CD", voReturnVal["OGDP_INST_DTL_SE_CD"]); //상세기관구분
            util.DataSet.setValue(app, "dsList", 0, "INST_NM", voReturnVal["LINK_INST_NM"]); //기관명

//            app.lookup("ipbInstNm").value = voReturnVal["LINK_INST_NM"];
            util.DataSet.setValue(app, "dsList", 0, "ESNTL_LINK_MNG_NO", voReturnVal["ESNTL_LINK_MNG_NO"]); //필수연계기관관리번호
            util.Control.redraw(app, "grpData");
        }
    }, initValue);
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
    
    var rdbCmitSe = app.lookup("rdbCmitSe");
    rdbCmitSe.focus();
    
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
    
    doSave();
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
                //util.Control.redraw(app, "grpInst");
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbInstSeSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbInstSe = e.control;
    
    if (cmbInstSe.value == "1" || cmbInstSe.value == "2" ||
        cmbInstSe.value == "3" || cmbInstSe.value == "4") {
        util.Control.setVisible(app, true,  "btnInstSearch");  //연계자원검색
        util.Control.setReadOnly(app, true, "ipbInstNm");  //기관명
    } else {
        util.Control.setVisible(app, false,  "btnInstSearch");  //연계자원검색
        util.Control.setReadOnly(app, false, "ipbInstNm");  //기관명
    }
    
    app.lookup("cmbDtlInstSe").value = "";
    app.lookup("ipbInstNm").value = "";
}

