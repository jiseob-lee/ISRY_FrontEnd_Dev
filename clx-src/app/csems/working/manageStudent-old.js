/************************************************
 * @파일명 : itgcm_sc_bas_31.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 3. 24. 오전 9:44:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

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
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
        app.lookup("dsFamInfo").clearFilter();
        app.lookup("dsAcbgStts").clearFilter();
        app.lookup("dsSchulwDscntc").clearFilter();
        app.lookup("dsEmpymnInfo").clearFilter();
        
        msCrudType = "READ";
    } else {
        
        if (psType == "CREATE") {
            app.lookup("dmDefInfo").clear();
            // 임시 데이터셋 클리어
            app.lookup("dsFamInfo").setFilter("column1 == '" + "1" +"'");
            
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
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess){
//        if(pbSuccess){
//            
//        }
//    });
    app.lookup("lcbReceipt").style.combo.css("width", "250px");
    app.lookup("lcbService").style.combo.css("width", "250px");
}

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
        var dmParam = app.lookup("dmDefInfo");
        dmParam.build(e.newValue);
        
        var rcp1 = dmParam.getValue("RCPT_RQST_COURS_LCLAS_SE_CD");
        var rcp2 = dmParam.getValue("RCPT_RQST_COURS_MLSFC_SE_CD");
        var rcp3 = dmParam.getValue("RCPT_RQST_COURS_SCLAS_SE_CD");
        var rcp4 = dmParam.getValue("RCPT_RQST_COURS_SE_CD");
        var svc1 = dmParam.getValue("SRVC_RESRCE_LCLAS_SE_CD");
        var svc2 = dmParam.getValue("SRVC_RESRCE_MLSFC_SE_CD");
        var svc3 = dmParam.getValue("SRVC_RESRCE_SCLAS_SE_CD");
        var svc4 = dmParam.getValue("SRVC_RESRCE_SE_CD");
        app.lookup("lcbReceipt").value = rcp1+","+rcp2+","+rcp3+","+rcp4;
        app.lookup("lcbService").value = svc1+","+svc2+","+svc3+","+svc4;
    }
    onCalBrthYmdValueChange();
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onTrprNmSearch(e){
    //사례대상자조회
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput3Search(e){
    /** 
     * @type cpr.controls.SearchInput
     */
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_007", "학교기본정보", 440, 550, function(e) {
        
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
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    alert("저장 되었습니다.");
    setDtlCrud("READ");
    
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCalBrthYmdValueChange(e){
    //연령계산
    var date = new Date();
    var val1 = date.getFullYear();
    var val2 = app.lookup("calBrthYmd").value.substr(0,4);
    var age  = Number(val1)-Number(val2);
    
    if(val2.length == 0) age = 0;
    app.lookup("ipb16").value = "(만 "+age+"세)";
    
    if(age < 19){
        util.Control.setReadOnly(app, false, ["grp7"]);
    } else {
        util.Control.setReadOnly(app, true, ["grp7"]);
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onTrprNmClick(e){
    // 접수대상자 목록 호출
    var trprNm = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_099", "접수대상자 목록", 440, 540, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            util.Control.setValue(app, "trprNm", voReturnVal["column1"]);    //접수대상자
            //util.Control.setValue(app, "ipb14", voReturnVal["column7"]);  //접수담당자명
        }
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onRrnoEncptClick(e){
    // 주민번호로 개인식별번호 발급
    var rrnoEncpt = e.control;
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_098", "개인정보", 440, 540, function() {
        
    });
}

/*
 * "접수신청" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    /** 
     * @type cpr.controls.Button
     */
    util.openMainMenu(app, "app/itgcm/cas/itgcm_sc_cas_11", "사례관리 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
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
function onComsearchinput1Search(e){
    //주소찾기
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(pcEmb) {
        var dialog = pcEmb.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.lookup("dmDefInfo").setValue("ZIP"     , returnValue.getValue("ZIP_NO")); //우편번호
            app.lookup("dmDefInfo").setValue("PST_ADDR", returnValue.getValue("ROAD_ADDR")); //우편주소
            app.lookup("dmDefInfo").setValue("DADDR"   , returnValue.getValue("DETAIL_ADDR")); //상세주소
            util.Control.redraw(app, "grp1");
            
        }
    });
}

/*
 * 링크드 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * LinkedComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onLcbReceiptSelectionChange(e){
    //접수의뢰 선택값 설정
    var dmParam = app.lookup("dmDefInfo");
    var rcpVal  = app.lookup("lcbReceipt").value;
    var rpVal   = rcpVal.split(",");
    var rcp1    = "00";
    var rcp2    = "";
    var rcp3    = "";
    var rcp4    = "";
    
    for(var i=0; i<rpVal.length; i++){
        eval("rcp"+Number(i+1)+"= rpVal["+i+"]");
    }
    
    dmParam.setValue("RCPT_RQST_COURS_LCLAS_SE_CD" , rcp1);
    dmParam.setValue("RCPT_RQST_COURS_MLSFC_SE_CD" , rcp2);
    dmParam.setValue("RCPT_RQST_COURS_SCLAS_SE_CD" , rcp3);
    dmParam.setValue("RCPT_RQST_COURS_SE_CD"       , rcp4);
}

/*
 * 링크드 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * LinkedComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onLcbServiceSelectionChange(e){
    //희망서비스 선택값 설정
    var dmParam = app.lookup("dmDefInfo");
    var svcVal  = app.lookup("lcbService").value;
    var spVal   = svcVal.split(",");
    var svc1    = "00";
    var svc2    = "";
    var svc3    = "";
    var svc4    = "";
    
    for(var i=0; i<spVal.length; i++){
        eval("svc"+Number(i+1)+"= spVal["+i+"]");
    }
    
    dmParam.setValue("SRVC_RESRCE_LCLAS_SE_CD" , svc1);
    dmParam.setValue("SRVC_RESRCE_MLSFC_SE_CD" , svc2);
    dmParam.setValue("SRVC_RESRCE_SCLAS_SE_CD" , svc3);
    dmParam.setValue("SRVC_RESRCE_SE_CD"   , svc4); 
}

/*
 * "저장" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
    var btnSave2 = e.control;
    var btnSave = e.control;
    
    alert("저장 되었습니다.");
    setDtlCrud("READ");
    
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick2(e){
    var btnUpdate = e.control;
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick2(e){
    var btnRestore = e.control;
        setDtlCrud("READ");
}

/*
 * "사례관리 등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){
    /** 
     * @type cpr.controls.Button
     */
    util.openMainMenu(app, "app/itgcm/cas/itgcm_sc_cas_11", "사례관리 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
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
 * "승인처리" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click2(e){
    var btn7 = e.control;
    
    
    util.Msg.alert(app, "접수승인처리 되었습니다.", null, function(){}, "승인처리");
}


/*
 * "개인정보" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e){
    var btn4 = e.control;
    /** 
     * @type cpr.controls.Button
     */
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
 * "원스크린" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
    /** 
     * @type cpr.controls.Button
     */
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 940, 760, function() {
        
    });
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick2(e){
    var btnDelete = e.control;
    
}

/*
 * "미승인처리" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;

    util.Msg.alert(app, "미승인처리 되었습니다.", null, function(){}, "미승인처리");
    
}

/*
 * "서류 작성" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/applyEntrance", "참가신청서", 1400, 860, function(){
    });
    
}

/*
 * "동의서 보기" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/agreement", "참가자 동의서", 940, 760, function(){
    });

}

/*
 * "설문지 보기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn8 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeStudent", "사전설문지(청소년 작성)", 940, 760, function(){
    });
    
}

/*
 * "설문지 보기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;
    util.Dialog.open(app, "app/csems/survey/surveyBeforeProtector", "사전설문지(보호자 작성)", 940, 760, function(){
    });
    
}

/*
 * "첨부파일 관리" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/papersEtc", "작성서류 및 기타서류 첨부", 940, 760, function(){
    });
    
}

/*
 * "검사지 작성" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    util.Dialog.open(app, "app/csems/survey/csems_sc_cli_35", "문장완성검사 (SCT)", 940, 760, function(){
    });
    
}

/*
 * "설문지 작성" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    var btn12 = e.control;
    util.Dialog.open(app, "app/csems/survey/csems_sc_cli_36", "인성검사", 940, 760, function(){
    });
    
}
