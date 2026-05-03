/************************************************
 * @파일명 : casePlan.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 9. 8. 오후 16:28:29
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//사용자 권한 시스템
var sUserNm =  util.Auth.getUserInfo(app, "USER_NM");  //종사자명
var sUserNo =  util.Auth.getUserInfo(app, "ENFSN_NO"); //종사자번호
var sInstNo =  util.Auth.getUserInfo(app, "INST_NO");  //기관번호
var sInstNm = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

//오늘날짜 설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var sCaseMngNo     = null;
var sCaseMngOdrno  = null;

var sPicAuthrtSeCd = null; //담당자권한구분코드

//=================================================================================
// [Function]
//================================================================================= 

function callList(poData1, poData2){

    app.getHostAppInstance().getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsPic") {
                var rIdx = -1;
                var iDataRow = ctrl.findFirstRow("NEW_CASE_PIC_NO == '" +sUserNo + "'");
                if(iDataRow != null) {
                    rIdx = iDataRow.getIndex();
                }

                if(rIdx > -1) {
                    sPicAuthrtSeCd = ctrl.getValue(rIdx, "PIC_AUTHRT_SE_CD");
                }
            }
        }
    });

    sCaseMngNo    = poData1;
    sCaseMngOdrno = poData2;

    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"    , poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO" , poData2);

    doList();
}
exports.callList = callList;

function chkVal(poData1) {

    var dsIndivPlan = app.lookup("dsIndivPlan");

    if(dsIndivPlan.getValue(0, "APRV_YN") == "Y") {
        util.Msg.alert(app, "개별화계획 승인처리가 되어 저장이 불가합니다.");
        return false;
    }

    return true;
}
exports.chkVal = chkVal;

//버튼 활성화 이벤트
function setDtlStts(msCrudType){
    
    var userEnfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO");
    var aprvPicNo = app.lookup("dsIndivPlan").getValue(0, "APRV_PIC_NO");

    util.Control.setEnable(app, false, ["btnAprv"]);
    
    if(msCrudType == "UPDATE") {
        if(sPicAuthrtSeCd == "06") {
            util.Control.setEnable(app, true , ["btnAprv"]);
        } else {
            util.Control.setEnable(app, false, ["btnAprv"]);
        }
    }else if(msCrudType == "READ"){
        if(userEnfsnNo == aprvPicNo){
            util.Control.setEnable(app, true , ["btnAprv"]);
        }else {
            util.Control.setEnable(app, false, ["btnAprv"]);
        }
    }
}
exports.setDtlStts = setDtlStts;

function doList() {
    
    var dsIndivPlan = app.lookup("dsIndivPlan");
    var dmSearch = app.lookup("dmSearch");
    
    util.DataSet.clear(app, "dsIndivPlan");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var dsIndivPlan = app.lookup("dsIndivPlan");
            if(dsIndivPlan.getRowCount() == 0) {
                dsIndivPlan.insertRow(0);
                dsIndivPlan.setValue(0, "CASE_MNG_NO"   , sCaseMngNo);
                dsIndivPlan.setValue(0, "CASE_MNG_ODRNO", sCaseMngOdrno);
            }
        }
    
        if(dsIndivPlan.getValue(0, "PIC_NO") == null || dsIndivPlan.getValue(0, "PIC_NO") == "" ){
            dsIndivPlan.setValue(0, "PIC_NO", sUserNo);
            dmSearch.setValue("PIC_NO", sUserNo);
            app.lookup("comSearchInput3").value = sUserNm;
        }        
        
        setDtlStts("READ");
        app.lookup("grpSrvcGrPvsnPlanInfo").redraw();
    });
    
    
    
}

function doSave() {   

    //조회 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장 되었습니다.");
            doList();
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    app.lookup("opt11").value = util.Auth.getInstAuthInfo(app, "INST_NM");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){

    
}

/*
 * "승인" 버튼(btnAprv)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAprvClick(e){
    
    var btnAprv = e.control;
    
    util.Msg.confirm(app, "승인하시겠습니까?", null,
    function() { //승인진행
        var dsIndivPlan = app.lookup("dsIndivPlan");
        dsIndivPlan.setValue(0, "APRV_YN"       , "Y");
        dsIndivPlan.setValue(0, "APRV_PIC_NO"   , sUserNo);
        dsIndivPlan.setValue(0, "APRV_PIC_NM"   , sUserNm);
        dsIndivPlan.setValue(0, "APRV_INST_NO"  , sInstNo);
        dsIndivPlan.setValue(0, "APRV_INST_NM"  , sInstNm);
        dsIndivPlan.setValue(0, "APRV_YMD"      , vsToday);

        doSave();
    },
    function() { //승인취소
        return false;
    }, "승인확인");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 승인자명
 */
function onComSearchInput1Search(e){

    var comSearchInput1 = e.control;

    //종사자(담당자)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dsIndivPlan = app.lookup("dsIndivPlan");

            dsIndivPlan.setValue(0, "APRV_PIC_NO" , voReturnVal.getValue("MEMBER_NO")); //승인담당자번호(MEMBER_NO)
            dsIndivPlan.setValue(0, "APRV_PIC_NM" , voReturnVal.getValue("FLNM"));      //승인담당자명(FLNM_ENCPT)            
            dsIndivPlan.setValue(0, "APRV_INST_NO", voReturnVal.getValue("INST_NO"));   //숭인기관번호(INST_NO)
            dsIndivPlan.setValue(0, "APRV_INST_NM", voReturnVal.getValue("INST_NM"));   //승인기관명(INST_NM)

            util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 승인기관명
 */
function onComSearchInput2Search(e){
    
    var comSearchInput2 = e.control;
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput3Search(e){
    var comSearchInput3 = e.control;
    
    
    //종사자(담당자)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            var dsIndivPlan = app.lookup("dsIndivPlan");
            var dmSearch = app.lookup("dmSearch");
            
            dsIndivPlan.setValue(0, "PIC_NM", voReturnVal.getValue("FLNM"));
            dsIndivPlan.setValue(0, "PIC_NO", voReturnVal.getValue("MEMBER_NO"));
            dmSearch.setValue("PIC_NO", voReturnVal.getValue("MEMBER_NO"));
            
            util.Control.redraw(app, "grpSrvcGrPvsnPlanInfo");
        }
    });
}
