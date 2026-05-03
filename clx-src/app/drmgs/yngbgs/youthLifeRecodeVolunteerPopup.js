/************************************************
 * @파일명 : youthliferecode_volunteer_reg.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 25. 오전 11:23:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 수정 : 2022. 6. 20. Cha.Yoon.Hee
 *         2022. 7. 19. Choi.Doo.Il 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sType = null;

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
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp1")) return false;

    var objMultifileupload = app.lookup("cmnMultifileUpload");//첨부파일
    objMultifileupload.send(function(){

        if(objMultifileupload.getFileList().length == 0) {
            app.lookup("dmSaveSvcb").setValue("ATFINO", "");
        }

        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess){
                
                var msgCn = "";
                if(sType == "CREATE") {
                    msgCn = "등록 되었습니다.";
                } else if(sType == "MODIFY") {
                    msgCn = "수정 되었습니다.";
                }

                util.Msg.notify(app, "INF-M000", msgCn);

                app.close({
                    complete : "Y"
                });
            }
        });
    });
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
        sType          = voInitValue.type;
        var selectData = voInitValue.selectData;

        util.DataMap.clear(app, "dmSaveSvcb");

        var voDsMap = app.lookup("dmSaveSvcb");
        voDsMap.setValue("TYPE", sType);
        
        // 부모창에서 전달받은 ROW DATA 셋팅
        if(sType == "CREATE") {
            voDsMap.setValue("CASE_MNG_NO"   , voInitValue.caseMngNo);
            voDsMap.setValue("CASE_MNG_ODRNO", voInitValue.caseMngOrdno);
            voDsMap.setValue("USE_YN"        , "Y");

        } else if(sType == "MODIFY") {
            if(selectData.length > 0) {
                var data    = selectData[0];
                
                voDsMap.setValue("CASE_MNG_NO"    , data.CASE_MNG_NO);
                voDsMap.setValue("CASE_MNG_ODRNO" , data.CASE_MNG_ODRNO);
                voDsMap.setValue("INDEX_SN"       , data.INDEX_SN);
                voDsMap.setValue("SVCB_YR"        , data.YR);
                voDsMap.setValue("SVCB_PLACE_NM"  , data.PLACE_SPRVSN_INST_NM);
                voDsMap.setValue("ACTVT_CN"       , data.ACTVT_CN);
                voDsMap.setValue("SVCB_HR"        , data.HR);
                voDsMap.setValue("ATFINO"         , data.ATFINO);
                voDsMap.setValue("USE_YN"         , data.USE_YN);
                
                var sYmdPrd = data.YMD_PRD;
                var arrYmdPrd = sYmdPrd.split("~");
                if(arrYmdPrd.length > 0) {
                    voDsMap.setValue("SVCB_BGNG_YMD"  , arrYmdPrd[0]);
                    voDsMap.setValue("SVCB_END_YMD"   , arrYmdPrd[1]);
                }
            }
        }

        //첨부파일 정보 조회
        app.lookup("cmnMultifileUpload").getFiles();

        util.Control.redraw(app, "grp1");

        // TYPE(등록 or 수정)에 따른 버튼 visible 처리        
        app.lookup("btn3").visible   = false;
        app.lookup("btn1").visible = false;        

        if(sType == "CREATE") {
            app.lookup("btn3").visible   = true;

        } else if(sType == "MODIFY") {
            app.lookup("btn1").visible = true;
                        
        }
    }
}

/*
 * "등록" 버튼(btnReg)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var dmSaveSvcb = app.lookup("dmSaveSvcb");
    if (ValueUtil.isNull(dmSaveSvcb.getValue("SVCB_YR"))) {
        util.Msg.alert(app, "연도를 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmSaveSvcb.getValue("SVCB_BGNG_YMD"))) {
        util.Msg.alert(app, "기간을 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmSaveSvcb.getValue("SVCB_PLACE_NM"))) {
        util.Msg.alert(app, "장소 또는 주간기관명을 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmSaveSvcb.getValue("SVCB_HR"))) {
        util.Msg.alert(app, "시간을 입력하세요.");
        return;
    }
    doSave();
}

/*
 * "수정" 버튼(btnMdfcn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    
    var btn1 = e.control;

    doSave();
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){

    var btnClose = e.control;

    app.close();    
}