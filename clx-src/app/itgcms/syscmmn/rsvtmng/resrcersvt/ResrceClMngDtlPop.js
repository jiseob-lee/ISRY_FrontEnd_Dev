/************************************************
 * @파일명 : ResrceClMngDtlPop.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 8. 29.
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

var viewType = ""

var voDmDtlParam = "";
var voDmDpcnYn = "";

var useYn = "Y"; //default
var ptcptnPsblty = "N"; //default
//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 초기화
 */
function reset(){
    
    
    // 자원대분류구분 select box 초기화
    app.lookup("cmb3").selectItem(0);
    
    // 사용여부 라디오 버튼 초기화
    useYn = "Y";
    // 대상자참여가능여부 라디오 버튼 초기화
    ptcptnPsblty = "N";
      
    
}


/**
 * 초기 설정
 */
function init(){
    
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 타입 : 등록, 상세, 수정, 삭제
    viewType = voInitValue["viewType"];
    
    userId = voInitValue["userId"];
    
    instNo = voInitValue["instNo"];
    
    enfsnNo = voInitValue["enfsnNo"];
    
    
    // 단위업무구분코드
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04) 외 다수
    untTaskwkSeCd = voInitValue["untTaskwkSeCd"];
    console.log("untTaskwkSeCd == " + untTaskwkSeCd);
    // 자원분류관리고유번호
    resrceClMngEsntalNo = voInitValue["resrceClMngEsntalNo"];
    
    
    voDmDtlParam = app.lookup("dmDtlParam");
    voDmDpcnYn = app.lookup("dmDpcnYn");
    

    // 요청 파라메터 초기화
    voDmDtlParam.clear();
    voDmDpcnYn.clear();
    
    
    voDmDtlParam.setValue("INST_NO", instNo);
    voDmDtlParam.setValue("USER_ID", userId);
    voDmDtlParam.setValue("ENFSN_NO", enfsnNo);
    voDmDtlParam.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    voDmDtlParam.setValue("RESRCE_CL_MNG_ESNTAL_NO", resrceClMngEsntalNo);
        
    
    // 화면 구성(등록, 상세, 수정)
    setDtlCrud();

    // 화면 처리
    if (viewType == "CREATE") { // 신규 등록
        
        
        util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "I");
        
        app.lookup("grpBoardDtl").getLayout().setRowVisible(0, false);
            
        // 일시 기본값 적용(현재년도)
        var insertRowData = {
            INST_NO: instNo,
            UNT_TASKWK_SE_CD: untTaskwkSeCd,
            USER_ID: userId,
            ENFSN_NO: enfsnNo,
            RESRCE_CL_MNG_ESNTAL_NO: resrceClMngEsntalNo,
            USE_YN: useYn,
            SCHDL_RSVT_CONECA_USE_YN: ptcptnPsblty,
        }
        
        app.lookup("dsList").addRowData(insertRowData);
        //app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
                     
    } else if (viewType == "READ") { // 상세 진입
        
        
        util.DataMap.setValue(app, "dmDtlParam", "SAVE_TYPE", "U");
        
        app.lookup("grpBoardDtl").getLayout().setRowVisible(0, true);
        
        // 상세 조회
        doDtl();
    }
    
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "grpBoardDtl");
    
    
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
        
        
        useYn = util.DataSet.getValue(app, "dsList", 0, "USE_YN");
        
        ptcptnPsblty = util.DataSet.getValue(app, "dsList", 0, "SCHDL_RSVT_CONECA_USE_YN");
        
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
    });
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
        
    }
    
    
    //app.lookup("comFormTitle").title = "자원분류관리" + titleSeStr;
    //app.lookup("grpBoardDtl").fieldLabel = "자원분류관리" + titleSeStr;
    
    
    // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "comFormTitle");
    //util.Control.redraw(app, "grpBoardDtl");
    
}


/**
 * 자원명 중복 체크
 */
function doResrceNmDpcnCheck(){
    
    if(!validate()) return;
    
    // 자원명 중복 체크 서브미션 호출
    util.Submit.send(app, "subDpcn", function(pbSuccess) {
        if (pbSuccess) {
            
            // 자원 중복 여부
            var dpcnYn = util.DataMap.getValue(app, "dmDpcnYn", "DPCN_YN");
            
            
            // 사용 여부
            var useYn = util.DataMap.getValue(app, "dmDpcnYn", "USE_YN");
            
            
            if(dpcnYn == "Y"){
                
                var msg = "";
                
                if(useYn == "Y"){
                    msg = "사용 중 으로 등록되어있는 자원 입니다.";
                }else{
                    msg = "사용 안함 으로  등록되어있는 자원 입니다.";
                }
                
                util.Msg.alert(app, msg);
                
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
function onBtnSaveClick2(e){
    var btnSave = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doResrceNmDpcnCheck();
    });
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
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    app.lookup("rdb1").value = "N"
}
