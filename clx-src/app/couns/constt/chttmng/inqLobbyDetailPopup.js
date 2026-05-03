/************************************************
 * @파일명 : inqSpclaDtl.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 20. 오전 11:15:51
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-02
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
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(psStatus){
    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    util.DataSet.setValue(app, "dsBoardList", 0, "CNSLTNT_ID", "test123");
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        
        if(pbSuccess){
            app.close({type : "CRUD"});
        }
    });
}

/**
 * 게시글 상세 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function boardDtlCrud(psType) {
    console.log("boardDtlCrud......");
    var vcGrpBoradDtl = app.lookup("grpBoardDtl");
    
    // 수정 → 상세 페이지로
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        util.Control.setEnable(app, false, "btnClienaIndvIdntfcNo");
              
        util.Control.setVisible(app, false, ["btnSave", "btnCancel"]);
        util.Control.setVisible(app, true, ["btnDelete", "btnRevise"]);

    } else if (psType == "UPDATE") {
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        util.Control.setEnable(app, true, "btnClienaIndvIdntfcNo");
        
        util.Control.setVisible(app, true, ["btnSave", "btnCancel"]);
        util.Control.setVisible(app, false, ["btnDelete", "btnRevise"]);
    }
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 채팅로비 메모 전달 목록 (inqLobbyList)에서 전달받은 initValue 가져오기
    var voInitValue = app.getHostProperty("initValue");
    var dsBoardList = app.lookup("dsBoardList");
    
    // 상세페이지
    if(voInitValue["type"] == "READ"){
        
        // 채팅로비 메모 - 채팅로그고유번호
        var chttNo = voInitValue["chttNo"];
        util.DataMap.setValue(app, "dmDtlParam", "CHTT_LOG_ESNTAL_NO", chttNo);
        
        util.Control.setReadOnly(app, true, ["grpBoardDtl"]);
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
        
        // select 서브미션 호출
        util.Submit.send(app, "subList", function(){
            app.lookup("dsBoardList").setValue(0, "DPCN_YN", "N");          	
            app.lookup("grpData").redraw();
        });
    
    // 등록페이지
    }else if(voInitValue["type"] == "CREATE"){
        
        // session 정보의 ID 가져오기
        var loginId = util.Auth.getUserInfo(app, "USER_ID");
        console.log("loginId === " + loginId);
        
        // session 정보의 이름 가져오기
        var loginNm = util.Auth.getUserInfo(app, "USER_NM");
        console.log("loginNm === " + loginNm);
        
        dsBoardList.addRow();
        app.lookup("dsBoardList").setValue(0, "CNSLTNT_ID", loginId);
        app.lookup("dsBoardList").setValue(0, "CNSLTNT_NCKN_NM", loginNm);
        
        util.Control.setReadOnly(app, false, ["grpBoardDtl"]);
        util.Control.setEnable(app, true, "btnClienaIndvIdntfcNo");
        util.Control.setVisible(app, true, "btnSave");
        
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    doSave();
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    app.lookup("dsBoardList").commit();
    boardDtlCrud("UPDATE");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsBoardList", 0);
        doSave();
    });
}

/*
 * "취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    app.lookup("dsBoardList").revert();
    boardDtlCrud("READ");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close({type : "Close"});
}

/*
 * "상담자 검색" 버튼(btnClienaIndvIdntfcNo2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClienaIndvIdntfcNo2Click(e){
    var btnClienaIndvIdntfcNo2 = e.control;
    /**
     * 상담자 팝업 호출
     */

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "상담자 목록" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            var consttId = returnValue.USER_ID;
            console.log("dddddddddddd:"+consttId);
            app.lookup("ipb2").putValue(consttId);
        }
        
    });   
}

/*
 * "내담자 검색" 버튼(btnClienaIndvIdntfcNo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClienaIndvIdntfcNoClick(e){
    var btnClienaIndvIdntfcNo = e.control;
    /**
     * 내담자목록 팝업 호출
     */

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ClientSingle", "내담자 목록" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            var id = returnValue.getValue("USER_ID");
            console.log("dddddddddddd:"+id);
            app.lookup("ipb1").putValue(id);
            idDpcnIdnty(id);
        }
              
    });  
}

/*
 * 내담자 검색 싱글 팝업을 통해 가져온 ID가 AYB260(채팅로비메모)에 존재하는지 즉, 중복확인 함수
 */
function idDpcnIdnty(userID) {
    
    util.DataMap.setValue(app, "dmIdCheck", "ID", userID);
    
    util.Submit.send(app, "subIdCheck", function(pbSuccess){
        if(pbSuccess) {
            var check = app.lookup("dmIdCheck").getValue("CHECK");
            
            if(check == "00") {
                app.lookup("opt1").style.css("color", "blue");
                app.lookup("opt1").value = "등록 가능한 ID입니다.";
                app.lookup("dsBoardList").setValue(0, "DPCN_YN", "N");
//                util.Msg.alert(app, "등록 가능한 ID입니다.", null, null, "중복확인");
            } else {
                app.lookup("opt1").style.css("color", "red");
                app.lookup("opt1").value = "이미 등록된 ID입니다. 저장시 기존 메모내용은 삭제됩니다.";
                app.lookup("dsBoardList").setValue(0, "DPCN_YN", "Y");
//                util.Msg.alert(app, "이미 등록된 ID입니다. 저장시 기존 메모내용은 삭제됩니다.", null, null, "중복확인");
            }
        }   
    });
}

/*
 * "중복확인" 버튼(btnClienaIndvIdntfcNo3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClienaIndvIdntfcNo3Click(e){
    var btnClienaIndvIdntfcNo3 = e.control;
    
    var id = app.lookup("ipb1").value;
    
    util.DataMap.setValue(app, "dmIdCheck", "ID", id);
    
    util.Submit.send(app, "subIdCheck", function(pbSuccess){
        if(pbSuccess) {
            var check = app.lookup("dmIdCheck").getValue("CHECK");
            if(check == "00"){
                
            } else {
                util.Msg.alert(app, "중복된 아이디입니다.");
                app.lookup("ipb1").putValue("");
                return false;
            }
        }
    });
    
}
