/************************************************
 * @파일명 : ResrceRsvtDtlPop.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 8. 30.
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userId = "";    //로그인 사용자 아이디

var instNo = "";    //로그인 사용자 기관번호

var enfsnNo = "";   //로그인 사용자 종사자번호

// 단위업무구분코드
// EX) 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04) 외
var untTaskwkSeCd = "";

// 자원분류관리고유번호
var resrceClMngEsntalNo = "";

// 예약일렬번호(색인일련번호)
var rsvtSn = "";

var viewType = ""

var voDmDtlParam = "";

var sysDate = "";



var startDate = "";
var beforeStartDate = "";

var startTime = moment().hour(00).minute(00).second(00);
var beforeStrTime = moment().hour(00).minute(00).second(00);
var startHour = "";
var startMinute = "";

var endDate = "";
var beforeEndDate = "";

var endTime = moment().hour(00).minute(00).second(00);
var beforeEndTime = moment().hour(00).minute(00).second(00);
var endHour = "";
var endMinute = "";


//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 초기화
 */
function reset(){
    
    // 자원대분류구분 select box 초기화
    app.lookup("cmb5").selectItem(0);
    
    // 자원선택 select box 초기화
    app.lookup("cmb3").selectItem(0);
    
    
//    // 사용시작시간 select box 초기화
//    app.lookup("cmbStrTime2").selectItem(0);
//    
//    
//    // 사용시작시간 분 select box 초기화
//    app.lookup("cmbStrMin2").selectItem(0);
//    
//    
//    // 사용종료시간 select box 초기화
//    app.lookup("cmbStrTime3").selectItem(0);
//    
//    
//    // 사용종료시간 분 select box 초기화
//    app.lookup("cmbStrMin3").selectItem(0);
    
    
    // 예약일자 초기화
    sysDate = util.DataMap.getValue(app, "dmInitInfo", "SYS_DATE");
    
    
    startDate = "";
    startHour = "";
    startMinute = "";
    
    endDate = "";
    endHour = "";
    endMinute = "";

    util.DataSet.setValue(app, "dsList", 0, "DPCN_CHECK_START_TIME", "");
    
    
//    util.DataSet.setValue(app, "dsList", 0, "RSVT_BGNG_YMD", sysDate);
//    util.DataSet.setValue(app, "dsList", 0, "RSVT_END_YMD", sysDate);
////    
//    console.log("r RSVT_BGNG_YMD = " + util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD"));
//    console.log("r RSVT_END_YMD = " + util.DataSet.getValue(app, "dsList", 0, "RSVT_END_YMD"));
    
    // 시간 선택 초기화
//    app.lookup("cmnTimeCombo1").startTime = "";
//    app.lookup("cmnTimeCombo1").startMinute = "";
//    app.lookup("cmnTimeCombo1").endTime = "";
//    app.lookup("cmnTimeCombo1").endMinute = "";
    
}


/**
 * 초기 설정
 */
function init(){
    
    
//    userId = util.DataMap.getValue(app, "dmInitInfo", "USER_ID");
//    
//    instNo = util.DataMap.getValue(app, "dmInitInfo", "INST_NO");
//    
//    enfsnNo = util.DataMap.getValue(app, "dmInitInfo", "ENFSN_NO");
//    
//    untTaskwkSeCd = util.DataMap.getValue(app, "dmInitInfo", "UNT_TASKWK_SE_CD");
    
    //sysDate = util.DataMap.getValue(app, "dmInitInfo", "SYS_DATE");
    
    
    if(app.lookup("dsResrceClMngLclasSeCd").getRowCount() == 0){
        util.Msg.alert(app, "등록된 시설및물품 정보가 없습니다.\n공통코드에 시설및물품을 등록 해주세요.");
    }
            
    
    
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 타입 : 등록, 상세, 수정, 삭제
    viewType = voInitValue["viewType"];
    
    
    // 자원분류관리고유번호
    resrceClMngEsntalNo = voInitValue["resrceClMngEsntalNo"];
    
    // 예약일렬번호(색인일련번호)
    rsvtSn = voInitValue["rsvtSn"];
    
    
    userId = voInitValue["userId"];
    instNo = voInitValue["instNo"];
    enfsnNo = voInitValue["enfsnNo"];
    untTaskwkSeCd = voInitValue["untTaskwkSeCd"];
        
        
    voDmDtlParam = app.lookup("dmDtlParam");
    
    
    // 요청 파라메터 초기화
    voDmDtlParam.clear();
    
    
    // 상세 요청 param
    voDmDtlParam.setValue("INST_NO", instNo);
    voDmDtlParam.setValue("USER_ID", userId);
    voDmDtlParam.setValue("ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("RSVT_APLY_ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    voDmDtlParam.setValue("RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
    voDmDtlParam.setValue("RSVT_SN", rsvtSn);
           
    // 화면 구성(등록, 상세, 수정)
    setDtlCrud();
    
    // 자원분류관리목록요청
    doResrceClMngList();
    
    // 화면 처리
    if (viewType == "CREATE") { // 신규 등록
    
        util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "I");
        if(voInitValue.calVal != null){
            startDate = voInitValue.calVal;
            endDate = voInitValue.calVal;
        }else{
            startDate = sysDate;
            endDate = sysDate;
        }
        // 일시 기본값 적용(현재년도)
        var insertRowData = {
            INST_NO: instNo,
            UNT_TASKWK_SE_CD: untTaskwkSeCd,
            USER_ID: userId,
            ENFSN_NO: enfsnNo,
            RSVT_APLY_ENFSN_NO: enfsnNo,
            RSVT_BGNG_YMD: startDate,
            RSVT_END_YMD: endDate,
            RSVT_SE_CD: "01"
        }
        
        app.lookup("dsList").addRowData(insertRowData);
//        app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
        
    } else if (viewType == "READ") { // 상세 진입
            
            
            util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "U");
            if(userId != util.Auth.getUserInfo(app,"USER_ID")){
                app.lookup("btnUpdate").visible = false;
                app.lookup("btnDelete").visible = false;
            }else{
                app.lookup("btnUpdate").visible = true;
                app.lookup("btnDelete").visible = true;
            }
            
            doDtl();
    }
    
    
    

    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "grpBoardDtl");
      
}



/**
 * 자원분류관리 자원 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doResrceClMngList(psStatus){
    
    console.log("콤보 = " + app.lookup("cmb5").value);
    if(app.lookup("cmb5").value == "" || app.lookup("cmb5").value == null){
        console.log("콤보 = 선택");
        return false;
    }
    console.log("콤보 = 선택아님");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subResrceClMngList", function(pbSuccess){
        if(pbSuccess) {
            
            if(viewType == "CREATE"){
                // 자원선택 select box 초기화
                app.lookup("cmb3").selectItem(0);
            }
            
            
            
            if(app.lookup("cmb3").value == "선택"){
                if(app.lookup("dsResrceClMngList").getRowCount() == 0){
                    util.Msg.alert(app, "등록된 시설및물품 명칭 정보가 없습니다.\n시설및물품종류 등록을 해주세요.");
                }
            }else{
                if(app.lookup("dsResrceClMngList").getRowCount() == 0){
                    util.Msg.alert(app, "등록된 선택한 시설및물품에 명칭 정보가 없습니다.\n시설및물품종류 등록을 해주세요.");
                }
            }
            
            // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            util.Control.redraw(app, "grpBoardDtl");
    
        }
    });
    
    
    
    
}



/**
 * 필수 입력사항 체크
 */
function validate() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
    
    // 그룹 내 컬럼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    
    return true;
    
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    //if(!validate()) return;
    
    //저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            app.close("save");
        }
    });
}


/**
 * 상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtl(psStatus) {
    
    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDtl", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
        startDate = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_YMD").toString();
        
        startTime = util.DataSet.getValue(app, "dsList", 0, "RSVT_BGNG_HR").toString();
        
        endDate = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_YMD").toString();
        
        endTime = util.DataSet.getValue(app, "dsList", 0, "RSVT_END_HR").toString();
        
        app.lookup("cmbStrTime2").selectItem(app.lookup("cmbStrTime2").getIndexByValue(startTime.substring(0, 2)));
        app.lookup("cmbStrMin2").selectItem(app.lookup("cmbStrMin2").getIndexByValue(startTime.substring(2, 4)));
        
        app.lookup("cmbStrTime3").selectItem(app.lookup("cmbStrTime3").getIndexByValue(endTime.substring(0, 2)));
        app.lookup("cmbStrMin3").selectItem(app.lookup("cmbStrMin3").getIndexByValue(endTime.substring(2, 4)));
        
        
        util.DataSet.setValue(app, "dsList", 0, "DPCN_CHECK_START_TIME", startDate+startTime);
        
        console.log("##################################");
        console.log(util.DataSet.getValue(app, "dsList", 0, "RESRCE_CL_MNG_ESNTAL_NO"));
        console.log(util.DataSet.getValue(app, "dsList", 0, "RESRCE_NM"));
        
        util.DataSet.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_LCLAS_SE_CD", util.DataSet.getValue(app, "dsList", 0, "RESRCE_CL_MNG_LCLAS_SE_CD"));
        
        // 자원분류관리목록요청
        doResrceClMngList();
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
        
    });
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "grpBoardDtl");
}

/**
 * 날짜, 시간 VALIDATE 체크
 */
function saveValidateCheck(){
    var dtiReqDate2 = app.lookup("dtiReqDate2");
    var dtiReqDate3 = app.lookup("dtiReqDate3");
    
    var cmbStrTime2 = app.lookup("cmbStrTime2");
    var cmbStrTime3 = app.lookup("cmbStrTime3");

    var cmbStrMin2 = app.lookup("cmbStrMin2");
    var cmbStrMin3 = app.lookup("cmbStrMin3");
    
    if(dtiReqDate2.value < moment().format("YYYYMMDD")){
        util.Msg.alert(app, "시작일은 현재일과 같거나 커야합니다.", null, function(){
            dtiReqDate2.focus();
        });
        return false;
    }
    
    if(dtiReqDate3.value < dtiReqDate2.value ){
        util.Msg.alert(app, "종료일은 시작일과 같거나 커야합니다.", null, function(){
             dtiReqDate3.focus();
        });
        return false; 
    }
    
    if(dtiReqDate2.value <= moment().format("YYYYMMDD")
        && cmbStrTime2.value < moment().format("HH") ){
        util.Msg.alert(app, "사용시작시간(시)을 확인해주세요.", null, function(){
             cmbStrTime2.focus();
        });
        return false; 
    }
    
    if(dtiReqDate2.value <= moment().format("YYYYMMDD") 
        && cmbStrTime2.value <= moment().format("HH")
        && cmbStrMin2.value < moment().format("mm") ){
        util.Msg.alert(app, "사용시작시간(분)을 확인해주세요", null, function(){
             cmbStrMin2.focus();
        });
        return false; 
    }
    
    if(dtiReqDate3.value <= dtiReqDate2.value
        && cmbStrTime3.value < cmbStrTime2.value ){
        util.Msg.alert(app, "사용종료시간(시)을 확인해주세요.", null, function(){
             cmbStrTime3.focus();
        });
        return false; 
    }
    
    if(dtiReqDate3.value <= dtiReqDate2.value
        && cmbStrTime3.value <= cmbStrTime2.value
        && cmbStrMin3.value <= cmbStrMin2.value ){
        util.Msg.alert(app, "사용종료시간(분)을 확인해주세요.", null, function(){
             cmbStrMin3.focus();
        });
        return false; 
    }
    return true;
}


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} type 게시글 상세 조회 타입
 */
function setDtlCrud() {
    
    //console.log("setDtlCrud() -> viewType = " + viewType);
    
    var titleSeStr = "";
    
    if (viewType == "CREATE") {
        
        // 등록
        titleSeStr = "등록";
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnSave", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    } else if (viewType == "READ") {
        
        // 상세
        titleSeStr = "상세";
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnClose"]);
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
    } else if (viewType == "UPDATE") {
        
        // 수정
        titleSeStr = "수정";
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnClose"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        // 자원대분류구분 및 자원은 수정 못하게 처리함
        util.Control.setReadOnly(app, true, "cmb5");
        util.Control.setReadOnly(app, true, "cmb3");
        
    }
    
    
    //app.lookup("comFormTitle").title = "자원분류관리" + titleSeStr;
    //app.lookup("grpBoardDtl").fieldLabel = "자원분류관리" + titleSeStr;
    
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "comFormTitle");
    //util.Control.redraw(app, "grpBoardDtl");
    
}


/**
 * 사용시작일, 종료일 입력사항 체크
 */
//function useDateValidate() {
//    
//    if(Number(startDate) < Number(sysDate)){
//        util.Msg.alert(app, "시작일은 현재일과 같거나 커야합니다.");
//        return false;
//    }
//    
//    
//    if(Number(startDate) > Number(endDate)){
//        util.Msg.alert(app, "시작일은 종료일과 같거나 작아야합니다.");
//        return false;
//    }
//    
//    
//    if(Number(startDate) > Number(endDate)){
//        util.Msg.alert(app, "종료일은 시작일과 같거나 커야합니다.");
//        return false;
//    }
//    
//    
//    return true;
//    
//}



/**
 * 사용시작일, 종료일 입력사항 체크
 */
function useDateValidate(pcCtrl) {
    console.log("useDateValidate : " +startDate + "~" + endDate);
    
    if(Number(startDate) < Number(sysDate)){  
         util.Msg.alert(app, "시작일은 현재일과 같거나 커야합니다.", null, function(){
             pcCtrl.focus();
         });
         return false;         
    } 

    if(Number(startDate) > Number(endDate)){
        
        util.Msg.alert(app, "종료일은 시작일과 같거나 커야합니다.", null, function(){
             pcCtrl.focus();
         });
         return false; 
         
    }
    
    
    return true;
    
}


/**
 * 사용시작,종료시간 입력사항 체크
 */
function beforeUseTimeValidate(pcCtrl){
       
    var vdBeforeStrTime = moment(beforeStrTime);
    var vdBeforeEndTime = moment(beforeEndTime);
        
    var vsStrTime = app.lookup("cmbStrTime2").value;
    var vsEndTime = app.lookup("cmbStrTime3").value;
    
    var vsStrMin = app.lookup("cmbStrMin2").value;
    var vsEndMin = app.lookup("cmbStrMin3").value;
    
    if(pcCtrl.id == "cmbStrTime2"){
        
        if(ValueUtil.isNull(vsEndTime)) return true;
        
        if(vdBeforeStrTime.format("HH") == vdBeforeEndTime.format("HH") &&
            ValueUtil.isNull(vsStrMin)) return true;
        
    } else if(pcCtrl.id == "cmbStrTime3"){
      
        if(ValueUtil.isNull(vsStrTime)) return true;
        
        if(vdBeforeStrTime.format("HH") == vdBeforeEndTime.format("HH") &&
           ValueUtil.isNull(vsEndMin)) return true;           
        
    } else if(pcCtrl.id == "cmbStrMin2"){
        if(ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if(ValueUtil.isNull(vsEndMin)) return true;
           
    } else {
        if(ValueUtil.isNull(vsStrTime) || ValueUtil.isNull(vsEndTime)) return true;
        
        if(ValueUtil.isNull(vsStrMin)) return true;
    }
    
    
    if(startDate == endDate){
        
        if(vdBeforeStrTime.format("HHmm") >= vdBeforeEndTime.format("HHmm")){
             util.Msg.alert(app, "종료시간은 시작시간 보다 커야합니다.", null, function(){
                 pcCtrl.focus();
             });
             return false;         
        } 
    
    }
    
    
    return true;     
}


/**
 * 요청할 dsList DataSet 에 시작시간, 종료시간 데이터 셋팅
 */
function dataSetUseTime(){
    
    
    util.DataSet.setValue(app, "dsList", 0, "RSVT_APLY_YMD", sysDate);
//    util.DataSet.setValue(app, "dsList", 0, "RSVT_BGNG_YMD", startDate);
//    util.DataSet.setValue(app, "dsList", 0, "RSVT_END_YMD", endDate);
    util.DataSet.setValue(app, "dsList", 0, "RSVT_BGNG_HR", startHour+startMinute);
    util.DataSet.setValue(app, "dsList", 0, "RSVT_END_HR", endHour+endMinute);
    
    
    console.log("### 저장데이터 ###");
    console.log(app.lookup("dsList").getRowDataRanged());
    
    
}


/**
 * 예약일 중복 체크
 */
function doResrceRsvtDpcnChk(){
    
    if(!validate()) return;
    
    // 예약일 중복 체크 서브미션 호출
    util.Submit.send(app, "subDpcn", function(pbSuccess) {
        if (pbSuccess) {
            
            // 중복 여부
            var dpcnYn = "";
            
            dpcnYn = util.DataMap.getValue(app, "dmDpcnYn", "DPCN_YN");
            
            if(dpcnYn == "Y"){
                util.Msg.alert(app, "이미 예약되어있는 자원 입니다.");
                return false;
            }else if(dpcnYn == "N"){
                //util.Msg.alert(app, "중복 아님 등록 가능");
                doSave();
            }
            
            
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
   
   /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            reset();
            init();
            
        }
    });
    
}


/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
async function onBtnSaveClick2(e){
    var btnSave = e.control;
    
    if(app.lookup("dsResrceClMngLclasSeCd").getRowCount() == 0){
        util.Msg.alert(app, "등록된 시설및물품 정보가 없습니다.\n공통코드에 시설및물품을 등록 해주세요.");
        return false;
    }

    if(app.lookup("cmb3").value == "선택"){
        if(app.lookup("dsResrceClMngList").getRowCount() == 0){
            util.Msg.alert(app, "등록된 시설및물품 명칭 정보가 없습니다.\n시설및물품종류 등록을 해주세요.");
            return false;
        }
    }else{
        if(app.lookup("dsResrceClMngList").getRowCount() == 0){
            util.Msg.alert(app, "등록된 선택한 시설및물품에 명칭 정보가 없습니다.\n시설및물품종류 등록을 해주세요.");
            return false;
        }
    }
    
    
    var valCheck = await saveValidateCheck();
    if(valCheck){
        util.Msg.confirm(app, "CRM-M001", null, function() {
            
            dataSetUseTime();
            doResrceRsvtDpcnChk();
    //        doSave();
        });
    }
}


/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick2(e){
    var btnUpdate = e.control;
    viewType = "UPDATE";
    setDtlCrud();
}


/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick2(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        util.DataSet.deleteRow(app, "dsList", 0);
    
        viewType = "DELETE";
    
        doSave();
    });
    
}


/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick2(e){
    var btnRestore = e.control;
    
    viewType = "READ";
    setDtlCrud();
}


/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick3(e){
    var btnClose = e.control;
    app.close();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if(vaNewSelection.length == 0) return false;
  
    var selectedLabel = vaNewSelection[0].label;
    var selectedValue = vaNewSelection[0].value;
    console.log("자원대분류구분 selected : " + selectedLabel + " / " + selectedValue);
    
    util.DataMap.setValue(app, "dmDtlParam", "RESRCE_CL_MNG_LCLAS_SE_CD", selectedValue);
    
    // 자원분류관리목록요청
    doResrceClMngList();

//    var selectedLabel = util.DataSet.getValue(app, "dsResrceClMngLclasSeCd", selectedIndex, "CMMNS_CD_VALUE_NM");
//    var selectedValue = util.DataSet.getValue(app, "dsResrceClMngLclasSeCd", selectedIndex, "CMMNS_CD_VALUE");
    
    
}





/*
 * 비포 사용시작 시간 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrTime2BeforeSelectionChange(e){
    var cmbStrTime2 = e.control;
    
    if(e.newSelection[0]){
        beforeStrTime = beforeStrTime.hour(e.newSelection[0].value);
        
//        if(!beforeUseTimeValidate(e.control)){
//            e.preventDefault();
//            if(e.oldSelection[0]) beforeStrTime = beforeStrTime.hour(e.oldSelection[0].value);
//        } 
    }
    
}

/*
 * 사용시작 시간 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrTime2SelectionChange(e){
    var cmbStrTime2 = e.control;
    startHour = cmbStrTime2.value;
    console.log("사용시작시간 = " + startHour);
}

/*
 * 비포 사용시작 시간 분 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrMin2BeforeSelectionChange2(e){
    var cmbStrMin2 = e.control;
    
    if(e.newSelection[0]){
        beforeStrTime = beforeStrTime.minute(e.newSelection[0].value);
        
//        if(!beforeUseTimeValidate(e.control)){
//            e.preventDefault();
//            if(e.oldSelection[0]) beforeStrTime = beforeStrTime.minute(e.oldSelection[0].value);
//        }
        
    }
    
}

/*
 * 사용시작 시간 분 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrMin2SelectionChange(e){
    var cmbStrMin2 = e.control;
    startMinute = cmbStrMin2.value;
    console.log("사용시작시간 분 = " + startMinute);
    
}

/*
 * 비포 사용종료 시간 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrTime3BeforeSelectionChange(e){
    var cmbStrTime3 = e.control;
    
    if(e.newSelection[0]){        
        beforeEndTime = beforeEndTime.hour(e.newSelection[0].value);
        
//        if(!beforeUseTimeValidate(e.control)){
//            e.preventDefault();
//            if(e.oldSelection[0]) beforeEndTime = beforeEndTime.hour(e.oldSelection[0].value);
//        } 
    } 
    
}

/*
 * 사용종료 시간 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrTime3SelectionChange(e){
    var cmbStrTime3 = e.control;
    endHour = cmbStrTime3.value;
    console.log("사용종료시간 = " + endHour);
    
}

/*
 * 비포 사용종료 시간 분 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbStrMin3BeforeSelectionChange(e){
    var cmbStrMin3 = e.control;
    
    if(e.newSelection[0]){        
        beforeEndTime = beforeEndTime.minute(e.newSelection[0].value);
        
//        if(!beforeUseTimeValidate(e.control)){
//            e.preventDefault();
//            if(e.oldSelection[0]) beforeEndTime = beforeEndTime.minute(e.oldSelection[0].value);
//        } 
    } 
    
}

/*
 * 사용종료 시간 분 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbStrMin3SelectionChange(e){
    var cmbStrMin3 = e.control;
    endMinute = cmbStrMin3.value;
    
}



/*
 * 사용시작일 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiReqDate2ValueChange(e){
    var dtiReqDate2 = e.control;
    
    startDate = moment(dtiReqDate2.text).format("YYYYMMDD");
    
    app.lookup("dtiReqDate3").value = startDate;
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDtiReqDate2BeforeValueChange3(e){
    var dtiReqDate2 = e.control;

    if(e.newValue){        
        startDate = moment(e.newValue).format("YYYYMMDD");
        
//        if(!useDateValidate(e.control)){
//            e.preventDefault();
//            if(e.oldValue) startDate = e.oldValue;
//        } 
    } 
}





/*
 * 사용종료일 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiReqDate3ValueChange(e){
    var dtiReqDate3 = e.control;
    
    endDate = moment(dtiReqDate3.text).format("YYYYMMDD");
    
    // 달력 변경시 마다 시작일시와 종료일시가 같아졌을 경우종료시간 체크 초기화
//    if(startDate == endDate){
//        
//        // 종료일시달력 변경시
//        if("" == startHour && "" == startMinute && "" == endHour && "" == endMinute) {
//        } else if(Number(startHour+startMinute) >= Number(endHour+endMinute)){
//        
//            util.Msg.alert(app, "종료시간은 시작시간보다 커야합니다.", null, function(){
//                 
//                 // 사용시작시간 select box 초기화
//                 app.lookup("cmbStrTime3").value = "";
//                 // 사용시작시간 분 select box 초기화
//                 app.lookup("cmbStrMin3").value = "";
//    
//             });
//             
//        }
//    
//    
//    }
    
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onDtiReqDate3BeforeValueChange2(e){
    var dtiReqDate3 = e.control;
    
//    endDate = moment(e.newValue).format("YYYYMMDD");
//    
//    if(!useDateValidate(e.control)){
//        //e.preventDefault();
//        //dtiReqDate3.focus();
//        endDate = moment(e.oldValue).format("YYYYMMDD");
//        dtiReqDate3.value = moment(endDate).format("YYYY-MM-DD");
//    }
    
    if(e.newValue){        
        endDate = moment(e.newValue).format("YYYYMMDD");
        
//        if(!useDateValidate(e.control)){
//            e.preventDefault();
//            if(e.oldValue) endDate = e.oldValue;
//        } 
    } 
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if(vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
    //var selectedIndex = vaNewSelection[0].row.getIndex();
    
    util.DataSet.setValue(app, "dsList", 0, "RESRCE_NM", selectedLabel);
//    util.DataSet.setValue(app, "dsList", 0, "RESRCE_CL_MNG_LCLAS_SE_CD", util.DataSet.getValue(app, "dsResrceClMngList", selectedIndex, "RESRCE_CL_MNG_LCLAS_SE_CD"));
//    console.log("자원분류코드 = " + util.DataSet.getValue(app, "dsResrceClMngList", selectedIndex, "RESRCE_CL_MNG_LCLAS_SE_CD"));
//    
//    
//    // 자원분류관리목록요청
//    doResrceClMngList();
//    
//    util.Control.redraw(app, "grpBoardDtl");
    
}
