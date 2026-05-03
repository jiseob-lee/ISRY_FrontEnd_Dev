/************************************************
 * @파일명 : youthliferecode_awards_reg.js
 * @프로그램명 :  
 * @작성자 : lee.taeho
 * @작성일자: 2022. 7. 15. 오전 11:23:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : lee.taeho
 * - 수정 : 2022. 7. 19. lee.taeho
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sType  = null;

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

    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp1")) return false;

    var objMultifileupload = app.lookup("cmnMultifileUpload");//첨부파일
    objMultifileupload.send(function(){
        
        if(objMultifileupload.getFileList().length == 0) {            
             app.lookup("dmArprCareer").setValue("ATFINO", "");            
         }
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subArprCareerSave", function(pbSuccess){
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
        util.DataMap.clear(app, "dmArprCareer");
        var voDsMap = app.lookup("dmArprCareer");
        voDsMap.setValue("TYPE", sType);
        
        console.log("sType ::::: " + sType);
        
        // 부모창에서 전달받은 ROW DATA 셋팅
        if(sType == "CREATE") {
            voDsMap.setValue("CASE_MNG_NO"   , voInitValue.caseMngNo);
            voDsMap.setValue("CASE_MNG_ODRNO", voInitValue.caseMngOrdno);
            voDsMap.setValue("USE_YN"        , "Y");

        } else if(sType == "MODIFY") {
            
            console.log("length ::::: " + selectData.length);
            
            if(selectData.length > 0) {
                var data    = selectData[0];
                
                console.log("INDV_DSCSN_REQSTD_NO 111::::: " + data.INDV_DSCSN_REQSTD_NO);
                console.log("INDV_DSCSN_REQSTD_NO 111::::: " + data.CASE_MNG_ODRNO);
                console.log("ARPR_YMD 111::::: " + data.ARPR_YMD);
                
                voDsMap.setValue("CASE_MNG_NO"          , data.INDV_DSCSN_REQSTD_NO);
                voDsMap.setValue("CASE_MNG_ODRNO"       , data.CASE_MNG_ODRNO);
                voDsMap.setValue("INDEX_SN"             , data.INDEX_SN);
                voDsMap.setValue("ARPR_YR"              , data.ARPR_YR);
                voDsMap.setValue("ARPR_NM"              , data.ARPR_NM);
                voDsMap.setValue("ARPR_GRAD_NM"         , data.ARPR_GRAD_NM);
                voDsMap.setValue("ARPR_YMD"             , data.ARPR_YMD);
                voDsMap.setValue("CNFER_INST_NM"        , data.CNFER_INST_NM);
                voDsMap.setValue("PTCPT_TRGT_NMPR_CN"   , data.PTCPT_TRGT_NMPR_CN);
                voDsMap.setValue("ATFINO"               , data.ATFINO);                
            }
        }

        //첨부파일 정보 조회
        app.lookup("cmnMultifileUpload").getFiles();

        util.Control.redraw(app, "grp1");

        // TYPE(등록 or 수정)에 따른 버튼 visible 처리        
        app.lookup("btn3")  .visible = false;
        app.lookup("btn1").visible = false;        

        if(sType == "CREATE") {
            app.lookup("btn3")  .visible = true;

        } else if(sType == "MODIFY") {
            app.lookup("btn1").visible = true;
                        
        }
    }
    
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수상경력 저장
 */
function onBtn1Click3(e){

    var btn1 = e.control;

    doSave();  
    
}

/*
 * "등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 등록버튼 클릭
 */
function onBtn3Click(e){
    
    var dmArprCareer = app.lookup("dmArprCareer");
    if (ValueUtil.isNull(dmArprCareer.getValue("ARPR_YR"))) {
        util.Msg.alert(app, "연도를 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmArprCareer.getValue("ARPR_NM"))) {
        util.Msg.alert(app, "수상명을 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmArprCareer.getValue("ARPR_YMD"))) {
        util.Msg.alert(app, "수상일자를 입력하세요.");
        return;
    }
    if (ValueUtil.isNull(dmArprCareer.getValue("CNFER_INST_NM"))) {
        util.Msg.alert(app, "수여기관을 입력하세요.");
        return;
    }
    
    doSave();
     
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.3
 * 닫기버튼 클릭
 */
function onBtn2Click(e){
    
    var btn2 = e.control;
    app.close();
    
}

