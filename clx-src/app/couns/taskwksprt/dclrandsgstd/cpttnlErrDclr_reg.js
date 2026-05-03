/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/*
 * 닫기 버튼 클릭할 때
 * app.close();
 * 
 */

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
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
    //     var vcGrpCont = app.lookup("grp3");
    //     // html스니펫, 에디터 전환 
    //     vcGrpCont.getLayout().setRowVisible(0, false); // 
    //     vcGrpCont.getLayout().setRowVisible(1, true);
    
    // alert(vsContent);
    // alert();
    
    /** @type typeName */
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M000", "저장되었습니다.");
            app.close();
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
    // 글 쓰기 버튼을 눌렀을 때 
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        // 화면 구성시 필요한 데이터 조회
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                app.lookup('cmb1').selectItem(0); // selectBox 1번째
                app.lookup('cmb2').selectItem(0); // selectBox 2번째
                
                var userId = util.Auth.getUserInfo(app, "USER_ID");
                var userName = util.Auth.getUserInfo(app, "USER_NM");
                
                //util.DataMap.setValue(app, "dmSearch", "userId", userId);
                //app.lookup("ipb1").value = "IP : " + util.DataMap.getValue(app, "dmSearch", "userIp");
                //app.lookup('ipb1').value = userName;
                
                util.Control.redraw(app, "grpData");
                //app.lookup("cmnDaterangePicker").startDate = moment().format("YYYYMMDD");
                //app.lookup("cmnDaterangePicker").endDate = moment().format("YYYYMMDD");
                //doList();     
                
            }
        });
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        
    }
}

/*
 * "작성취소" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    // util.DataMap.setValue(app, "dmSearch", "userId", userId);
    var userId = util.Auth.getUserInfo(app, "USER_ID");
    var userIp = app.lookup("opt11"); // 사용자 IP
    var userIpValue = userIp.value; // 사용자 IP값

    var vcHtmlEdit = app.lookup("cmnHtmlEditor"); // HTML 에디터
    var vsContent = vcHtmlEdit.getValue(); //에디터 값
    util.DataMap.setValue(app, "dmResult", "BBSCTTcn", vsContent);
    
    util.DataMap.setValue(app, "dmResult", "userId", userId);
    util.DataMap.setValue(app, "dmResult", "userIp", userIpValue);
    
    console.log(app.lookup("dmResult").getDatas());
    
    doSave();
    
}