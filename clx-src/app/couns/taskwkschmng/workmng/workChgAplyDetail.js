/************************************************
 * @파일명 : workChgAplyDetail.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 5. 오후 6:37:31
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
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                var APRV_STTS_SE_CD = app.lookup("dmList").getValue("APRV_STTS_SE_CD");
                var grp5Layout = app.lookup("grp5").getLayout();
                if ( APRV_STTS_SE_CD == "0") // 대기
                {
                    grp5Layout.setRowVisible(5, false);
                    grp5Layout.setRowVisible(6, false);
                    util.Control.setVisible(app, true, "btn1");
                } 
                else if ( APRV_STTS_SE_CD == "2") // 승인
                {
                    grp5Layout.setRowVisible(6, false);
                    util.Control.setVisible(app, false, "btn1");
                }
                else if ( APRV_STTS_SE_CD == "3") // 승인
                {
                    grp5Layout.setRowVisible(5, false);
                    util.Control.setVisible(app, false, "btn1");
                }
                util.Control.redraw(app, "grpData"); //grid는 제외.
                
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subRemove", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        var selectedRowData = voInitValue.selectedRowData;
        console.log("selectedRowData : ", selectedRowData);
        app.lookup("dmSearch").setValue("INDEX_SN", selectedRowData.INDEXSN);
        console.log("selectedRowData.INDEX_SN : ", selectedRowData.INDEXSN);
        
        doList();
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다.
         */
        util.Control.redraw(app, "grpData"); //grid는 제외.
    
    }
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close({type : "close"});
}

/*
 * "신청 취소" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onRemove(e){
    var btn1 = e.control;
    // 삭제
    util.Msg.confirm(app, "CRM-M002", null, function() {
    
        util.Submit.send(app, "subRemove", function(pbSuccess){
            if(pbSuccess){
                app.close({type : "delete"});
            }
        });

    });
    
}
